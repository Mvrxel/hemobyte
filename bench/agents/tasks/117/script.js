const YESTERDAY = "2026-10-14";
const MIN_SECONDS = 30 * 60;
const DEFAULT_REP = "Miriam Vogt";

const { webinars } = await tools.listWebinars({ from: YESTERDAY, to: YESTERDAY });
const ended = webinars.filter((webinar) => webinar.status === "ended");
let found = ended.filter((webinar) => /heat[\s-]*pump/i.test(webinar.title) && /retrofit/i.test(webinar.title));
if (found.length === 0) found = ended.filter((webinar) => /heat[\s-]*pump/i.test(webinar.title));
if (found.length === 0) found = ended;
if (found.length !== 1) {
  return { problem: "It is not clear which webinar is meant", webinarsYesterday: webinars };
}
const webinar = found[0];

const [{ stays }, { users }] = await Promise.all([
  tools.getAttendanceLog({ webinarId: webinar.id }),
  tools.listUsers({}),
]);

// Put the stays of each person together. People type in their address by hand.
const people = new Map();
for (const stay of stays) {
  const email = stay.email.trim().toLowerCase();
  if (!people.has(email)) people.set(email, { email, stays: [] });
  people.get(email).stays.push(stay);
}

const secondsAttended = (personStays) => {
  const sorted = [...personStays].sort((a, b) => Date.parse(a.joinedAt) - Date.parse(b.joinedAt));
  let seconds = 0;
  let presentUntil = 0;
  for (const stay of sorted) {
    const joined = Date.parse(stay.joinedAt);
    const left = Date.parse(stay.leftAt);
    // Time in the room on two devices at once counts only once.
    const overlap = Math.max(0, Math.min(presentUntil, left) - joined) / 1000;
    seconds += Math.max(0, stay.durationSeconds - overlap);
    presentUntil = Math.max(presentUntil, left);
  }
  return seconds;
};

const userEmails = new Set(users.map((user) => user.email.trim().toLowerCase()));
const longEnough = [...people.values()]
  .filter((person) => person.stays.every((stay) => stay.role === "attendee"))
  .map((person) => ({ ...person, seconds: secondsAttended(person.stays) }))
  .filter((person) => person.seconds >= MIN_SECONDS);
const colleagues = longEnough.filter((person) => userEmails.has(person.email));
const guests = longEnough.filter((person) => !userEmails.has(person.email));

const contactsByEmail = new Map();
for (let i = 0; i < guests.length; i += 20) {
  const { contacts } = await tools.findContacts({ emails: guests.slice(i, i + 20).map((person) => person.email) });
  for (const contact of contacts) {
    const email = contact.email.trim().toLowerCase();
    contactsByEmail.set(email, [...(contactsByEmail.get(email) ?? []), contact]);
  }
}

const userNames = new Map(users.map((user) => [user.id, user.name]));
const toCall = [];
let customersLeftOut = 0;

for (const person of guests) {
  const contacts = contactsByEmail.get(person.email) ?? [];
  if (contacts.some((contact) => contact.stage === "customer")) {
    customersLeftOut++;
    continue;
  }
  const contact = contacts.find((entry) => entry.ownerId !== null) ?? contacts[0];
  const ownerId = contact?.ownerId ?? null;
  const ownerName = ownerId === null ? undefined : userNames.get(ownerId);
  const typedCompany = person.stays.map((stay) => stay.company?.trim()).find(Boolean);
  toCall.push({
    rep: ownerName ?? DEFAULT_REP,
    name: contact ? `${contact.firstName} ${contact.lastName}`.trim() : person.stays[0].name.trim(),
    company: contact?.company || typedCompany || null,
    email: person.email,
    minutes: Math.floor(person.seconds / 60),
    inCrm: contact !== undefined,
    hadNoRep: ownerId === null,
    // The CRM names a rep who is not in the user list any more
    ...(ownerId !== null && ownerName === undefined ? { unknownOwnerId: ownerId } : {}),
  });
}

toCall.sort((a, b) => a.rep.localeCompare(b.rep) || a.name.localeCompare(b.name));

return {
  webinar: { title: webinar.title, startsAt: webinar.startsAt, endsAt: webinar.endsAt },
  count: toCall.length,
  toCall,
  customersLeftOut,
  colleaguesLeftOut: colleagues.map((person) => person.stays[0].name),
};
