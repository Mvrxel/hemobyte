const days = [
  ["Monday", "2026-04-20"],
  ["Tuesday", "2026-04-21"],
  ["Wednesday", "2026-04-22"],
  ["Thursday", "2026-04-23"],
  ["Friday", "2026-04-24"],
];
const names = ["Femke Bakker", "Joris van Dam"];

const [me, rooms, ...searches] = await Promise.all([
  tools.getMyProfile({}),
  tools.listRooms({}),
  ...names.map((name) => tools.searchPeople({ name })),
]);

// The search also finds longer names that contain the text, so an exact match goes first.
const matches = searches.map((hits, i) => {
  const exact = hits.filter((p) => p.name.trim().toLowerCase() === names[i].toLowerCase());
  return exact.length ? exact : hits;
});
if (matches.some((m) => m.length !== 1)) {
  return {
    booked: false,
    problem: "Could not tell who is meant",
    found: names.map((name, i) => ({
      name,
      matches: matches[i].map((p) => ({ name: p.name, email: p.email, jobTitle: p.jobTitle })),
    })),
  };
}
const guests = matches.map((m) => m[0]);
const people = [me, ...guests];

const fittingRooms = rooms
  .filter((r) => r.capacity >= people.length)
  .sort((a, b) => a.capacity - b.capacity || a.name.localeCompare(b.name));

// Start a few weeks early, so that a long absence that began before next week is included too.
const busyTimes = async ({ calendarId }) => {
  const events = await tools.listEvents({ calendarId, from: "2026-03-23", to: "2026-04-24" });
  return events.filter((e) => e.showAs === "busy");
};
const [peopleBusy, roomsBusy] = await Promise.all([
  Promise.all(people.map(busyTimes)),
  Promise.all(fittingRooms.map(busyTimes)),
]);
const isFree = (events, start, end) => !events.some((e) => e.start < end && e.end > start);

const LENGTH = 90;
const LUNCH_START = 12 * 60 + 30;
const LUNCH_END = 13 * 60 + 30;
const clock = (minutes) =>
  `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

let slot = null;
search: for (const [weekday, date] of days) {
  for (let from = 9 * 60 + 30; from + LENGTH <= 17 * 60; from += 30) {
    if (from < LUNCH_END && from + LENGTH > LUNCH_START) continue;
    const start = `${date}T${clock(from)}`;
    const end = `${date}T${clock(from + LENGTH)}`;
    if (!peopleBusy.every((events) => isFree(events, start, end))) continue;
    const room = fittingRooms.find((_, i) => isFree(roomsBusy[i], start, end));
    if (room) {
      slot = { weekday, start, end, room };
      break search;
    }
  }
}
if (!slot) {
  return { booked: false, problem: "No time next week when all three and a room that fits are free" };
}

const event = await tools.createEvent({
  title: "Museum pitch",
  start: slot.start,
  end: slot.end,
  attendeeEmails: guests.map((p) => p.email),
  roomId: slot.room.id,
});

return {
  booked: true,
  title: event.title,
  weekday: slot.weekday,
  start: event.start,
  end: event.end,
  room: { name: slot.room.name, floor: slot.room.floor, capacity: slot.room.capacity },
  invited: guests.map((p) => ({ name: p.name, email: p.email })),
};
