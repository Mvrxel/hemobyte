const TODAY = "2026-01-20";
const NOON = Date.parse(`${TODAY}T12:00:00Z`); // UTC is Irish time in winter

const [{ calls }, { contacts }] = await Promise.all([tools.listCalls({ date: TODAY }), tools.listContacts({})]);

const time = (call) => Date.parse(call.startedAt);
const clock = (call) => new Date(call.startedAt).toISOString().slice(11, 16);
const normalize = (number) => number.replace(/[^\d+]/g, "");

// Number -> names of the contacts that have it. The same person may be in the address book twice, with different numbers.
const namesByNumber = new Map();
for (const contact of contacts) {
  for (const phone of contact.phones) {
    const number = normalize(phone.number);
    if (!namesByNumber.has(number)) namesByNumber.set(number, new Set());
    namesByNumber.get(number).add(contact.name.trim());
  }
}
const namesFor = (number) => [...(namesByNumber.get(number) ?? [])];

const notPickedUp = calls.filter(
  (call) => call.direction === "inbound" && (call.result === "missed" || call.result === "voicemail")
);
const conversations = calls.filter((call) => call.result === "answered" && call.number !== null);

// "yes" if there was a conversation with the caller after the call, in either direction and on any of the caller's numbers.
// "maybe" if it was on a number that the caller shares with somebody else in the address book.
function spokenSince(call) {
  if (call.number === null) return "no";
  const number = normalize(call.number);
  const names = namesFor(number);
  let answer = "no";
  for (const conversation of conversations) {
    if (time(conversation) <= time(call)) continue;
    const otherNumber = normalize(conversation.number);
    if (otherNumber === number) return "yes";
    const otherNames = namesFor(otherNumber);
    if (!names.some((name) => otherNames.includes(name))) continue;
    if (names.length === 1 && otherNames.length === 1) return "yes";
    answer = "maybe";
  }
  return answer;
}

function summarize(missedCalls) {
  const callers = new Map();
  const leftOut = new Set();
  for (const call of missedCalls) {
    const number = call.number === null ? null : normalize(call.number);
    const names = number === null ? [] : namesFor(number);
    const who = number === null ? "hidden number" : names.length > 0 ? names.join(" or ") : number;

    const spoken = spokenSince(call);
    if (spoken === "yes") {
      leftOut.add(who);
      continue;
    }

    // Calls with a hidden number may come from different people, so each stays on its own.
    const key = number === null ? `hidden ${call.id}` : who;
    if (!callers.has(key)) callers.set(key, { who, inAddressBook: names.length > 0, numbers: [], calls: [] });
    const caller = callers.get(key);
    if (number !== null && !caller.numbers.includes(number)) caller.numbers.push(number);
    caller.calls.push({
      time: clock(call),
      ...(call.result === "voicemail" ? { voicemail: call.voicemailText ?? "(message without transcript)" } : {}),
    });
    if (spoken === "maybe") {
      caller.note = "There was a later conversation on a number that this contact shares with somebody else";
    }
  }
  const stillWaiting = [...callers.values()];
  return { stillWaiting, leftOut: [...leftOut].filter((who) => !stillWaiting.some((caller) => caller.who === who)) };
}

const morning = summarize(notPickedUp.filter((call) => time(call) < NOON));
const sinceNoon = summarize(notPickedUp.filter((call) => time(call) >= NOON));

return {
  didNotGetThroughThisMorning: morning.stillWaiting,
  leftOutBecauseSpokenToSince: morning.leftOut,
  didNotGetThroughSinceNoon: sinceNoon.stillWaiting,
};
