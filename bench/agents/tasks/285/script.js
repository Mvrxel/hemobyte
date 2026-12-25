const NOW = Date.parse("2026-03-03T18:20:00Z");
const FROM = "2026-03-03";
const TO = "2026-03-17";

const [{ calendars }, { sitters }] = await Promise.all([tools.listCalendars({}), tools.listSitters({})]);
const mine = calendars.filter((c) => c.primary);
const lenas = calendars.filter((c) => !c.primary && /\blena\b/i.test(c.name));
const milas = sitters.filter((s) => /\bmila\b/i.test(s.name));
if (!mine.length || !lenas.length || !milas.length) {
  return {
    problem: "Could not find everything that is needed",
    ownCalendarFound: mine.length > 0,
    lenasCalendarFound: lenas.length > 0,
    milaFound: milas.length > 0,
    calendars: calendars.map((c) => c.name),
    sitters: sitters.map((s) => s.name),
  };
}
const timeZone = mine[0].timeZone;

// Difference between local time and UTC in a time zone at a given moment, in milliseconds.
function zoneOffset(utcMs) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone,
      hourCycle: "h23",
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "numeric",
      minute: "numeric",
      second: "numeric",
    })
      .formatToParts(new Date(utcMs))
      .map((part) => [part.type, Number(part.value)]),
  );
  return Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second) - utcMs;
}
function toUtc(local) {
  const wallClock = Date.parse(`${local}Z`);
  return wallClock - zoneOffset(wallClock - zoneOffset(wallClock));
}

const [eventLists, slotLists] = await Promise.all([
  Promise.all(calendars.map((c) => tools.listEvents({ calendarId: c.id, from: FROM, to: TO }))),
  Promise.all(milas.map((s) => tools.getSitterAvailability({ sitterId: s.id, from: FROM, to: TO }))),
]);
const eventsOf = new Map(calendars.map((c, i) => [c.id, eventLists[i].events]));

const evenings = [];
for (let day = new Date(`${FROM}T00:00:00Z`); day.toISOString().slice(0, 10) <= TO; day.setUTCDate(day.getUTCDate() + 1)) {
  const date = day.toISOString().slice(0, 10);
  const start = toUtc(`${date}T19:00`);
  const end = toUtc(`${date}T23:00`);
  if (day.getUTCDay() === 0 || start <= NOW) continue;

  const blocking = (list) =>
    list.flatMap((calendar) =>
      eventsOf
        .get(calendar.id)
        .filter((event) => event.status !== "cancelled" && event.showAs === "busy")
        .filter((event) =>
          event.allDay
            ? event.start.slice(0, 10) <= date && date < event.end.slice(0, 10)
            : Date.parse(event.start) < end && Date.parse(event.end) > start,
        )
        .map((event) => ({ calendar: calendar.name, title: event.title, allDay: event.allDay, start: event.start, end: event.end })),
    );

  const sitterSlots = milas.flatMap((sitter, i) =>
    slotLists[i].slots.filter((slot) => slot.date === date).map((slot) => ({ sitter: sitter.name, from: slot.from, to: slot.to })),
  );
  const myEvents = blocking(mine);
  const lenasEvents = blocking(lenas);
  const milaCan = sitterSlots.some((slot) => slot.from <= "19:00" && ((slot.to === "00:00" ? "24:00" : slot.to) >= "23:00"));

  evenings.push({
    date,
    weekday: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][day.getUTCDay()],
    works: !myEvents.length && !lenasEvents.length && milaCan,
    myEvents,
    lenasEvents,
    milaCanStayTheWholeTime: milaCan,
    milaSlots: sitterSlots,
    // Shared calendars such as a family calendar do not rule an evening out, but are worth a mention.
    inOtherCalendars: blocking(calendars.filter((c) => !mine.includes(c) && !lenas.includes(c))),
  });
}

return {
  goodEvenings: evenings
    .filter((e) => e.works)
    .map(({ date, weekday, milaSlots, inOtherCalendars }) => ({ date, weekday, milaSlots, inOtherCalendars })),
  otherEvenings: evenings.filter((e) => !e.works).map(({ works, ...evening }) => evening),
  calendarsChecked: { mine: mine.map((c) => c.name), lena: lenas.map((c) => c.name) },
  sitter: milas.map((s) => ({ name: s.name, hourlyRate: s.hourlyRate })),
};
