const TODAY = "2026-05-07";
const TOMORROW = "2026-05-08";

const [{ parties }, { contacts }] = await Promise.all([
  tools.getGuestList({}),
  tools.searchContacts({ query: "Mark Ellery" }),
]);
const riders = parties.filter((party) => party.reply === "yes" && party.transfer === "pickup");

// Flight numbers that the typed text can stand for, such as "tp 1685" or "BA500 / TP1685".
function flightNumbers(typed) {
  const upper = typed.toUpperCase();
  const numbers = [upper.replace(/[^A-Z0-9]/g, "")];
  const pattern = /(?:^|[^A-Z0-9])([A-Z]{2}|[A-Z]\d|\d[A-Z])[\s.\-]*(\d{1,4})(?![A-Z0-9])/g;
  let match;
  while ((match = pattern.exec(upper)) !== null) numbers.push(match[1] + match[2]);
  return [...new Set(numbers)];
}

const lookups = new Map();
function lookUp(flightNumber, date) {
  const key = `${flightNumber} ${date}`;
  if (!lookups.has(key)) {
    lookups.set(
      key,
      (async () => {
        for (let attempt = 1; ; attempt++) {
          try {
            return { flight: await tools.getFlightStatus({ flightNumber, date }) };
          } catch (error) {
            if (attempt === 2) return { error: error.message };
            await new Promise((resolve) => setTimeout(resolve, 1000));
          }
        }
      })()
    );
  }
  return lookups.get(key);
}

const noFlightGiven = [];
const flightCancelled = [];
const flightUnclear = [];
const arrivedBeforeToday = [];
const pickups = new Map();

const checked = await Promise.all(
  riders.map(async (party) => {
    if (party.arrivalDate && party.arrivalDate < TODAY) return { party, earlier: true };
    if (!party.flight || !/\d/.test(party.flight)) return { party, noFlight: true };
    const dates = party.arrivalDate ? [party.arrivalDate] : [TODAY, TOMORROW];
    const results = await Promise.all(
      flightNumbers(party.flight).flatMap((number) => dates.map((date) => lookUp(number, date)))
    );
    return { party, results };
  })
);

for (const { party, earlier, noFlight, results } of checked) {
  const info = { name: party.name, people: party.people, flight: party.flight, arrivalDate: party.arrivalDate };
  if (earlier) {
    arrivedBeforeToday.push(info);
    continue;
  }
  if (noFlight) {
    noFlightGiven.push(info);
    continue;
  }

  const flights = results.filter((result) => result.flight).map((result) => result.flight);
  const toFunchal = flights.filter((flight) => flight.destination === "FNC");
  if (toFunchal.length !== 1) {
    let reason;
    if (toFunchal.length > 1) reason = "More than one flight to Funchal fits, probably because the arrival date is missing.";
    else if (flights.length > 0) reason = `This flight lands in ${flights[0].destination}, not in Funchal.`;
    else reason = `Flight not found: ${results[0].error}`;
    flightUnclear.push({ ...info, reason });
    continue;
  }

  const flight = toFunchal[0];
  if (flight.status === "cancelled") {
    flightCancelled.push({ ...info, flight: flight.flightNumber, scheduledArrival: flight.scheduledArrival });
    continue;
  }
  const key = `${flight.flightNumber} ${flight.date}`;
  if (!pickups.has(key)) {
    pickups.set(key, { flight, landing: flight.estimatedArrival ?? flight.scheduledArrival, parties: [], people: 0 });
  }
  const pickup = pickups.get(key);
  pickup.parties.push(party);
  pickup.people += party.people;
}

const list = [...pickups.values()].sort(
  (a, b) => a.landing.localeCompare(b.landing) || a.flight.flightNumber.localeCompare(b.flight.flightNumber)
);
const totalPeople = list.reduce((sum, pickup) => sum + pickup.people, 0);

const peopleText = (count) => `${count} ${count === 1 ? "person" : "people"}`;
function dayText(date) {
  const day = new Date(`${date}T00:00:00Z`);
  const weekday = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][day.getUTCDay()];
  const month = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][day.getUTCMonth()];
  return `${weekday} ${day.getUTCDate()} ${month}`;
}
function noteText({ flight, landing }) {
  const scheduled = flight.scheduledArrival.slice(11, 16);
  if (flight.status === "landed") return " (already landed)";
  if (landing.slice(0, 16) !== flight.scheduledArrival.slice(0, 16)) return ` (was ${scheduled})`;
  if (flight.status === "delayed") return " (delayed, no new time yet)";
  return "";
}

const lines = ["Hi Mark, here is the pickup list for Funchal airport. Landing times are local, as of Thursday morning."];
let currentDay = null;
for (const pickup of list) {
  const day = pickup.landing.slice(0, 10);
  if (day !== currentDay) {
    lines.push("", dayText(day).toUpperCase());
    currentDay = day;
  }
  const names = pickup.parties.map((party) => `${party.name} (${party.people})`).join(", ");
  lines.push(
    `${pickup.landing.slice(11, 16)} ${pickup.flight.flightNumber} from ${pickup.flight.origin}${noteText(pickup)}: ${names} = ${peopleText(pickup.people)}`
  );
}
lines.push("", `Total: ${peopleText(totalPeople)} on ${list.length} ${list.length === 1 ? "flight" : "flights"}`);
const text = lines.join("\n");

// Only text when it is clear which contact is Mark.
const normalize = (name) => name.trim().toLowerCase().replace(/\s+/g, " ");
const reachable = contacts.filter((contact) => contact.phone);
let marks = reachable.filter((contact) => normalize(contact.name) === "mark ellery");
if (marks.length === 0) marks = reachable.filter((contact) => normalize(contact.name).startsWith("mark ellery "));
const phones = new Set(marks.map((contact) => contact.phone.replace(/\D/g, "").slice(-9)));

const message = { sent: false, text };
if (list.length === 0) {
  message.problem = "There is no flight to put on the list, so nothing was sent.";
  delete message.text;
} else if (phones.size !== 1) {
  message.problem =
    phones.size === 0
      ? "No contact called Mark Ellery with a phone number was found, so nothing was sent."
      : "There are several contacts called Mark Ellery with different numbers, so nothing was sent.";
  message.contacts = contacts.map(({ name, phone, email }) => ({ name, phone, email }));
} else {
  try {
    await tools.sendTextMessage({ contactId: marks[0].id, text });
    message.sent = true;
    message.to = { name: marks[0].name, phone: marks[0].phone };
  } catch (error) {
    message.problem = `Sending failed: ${error.message}`;
  }
}

return {
  message,
  totalPeople,
  // These want a lift but are not on Mark's list.
  noFlightGiven,
  flightCancelled,
  flightUnclear,
  arrivedBeforeToday,
};
