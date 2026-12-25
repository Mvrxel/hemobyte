const OUR_ZONE = "Europe/Lisbon";
const DAYS = ["2026-04-20", "2026-04-21", "2026-04-22", "2026-04-23", "2026-04-24"];
const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;

const words = (s) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().split(/[\s-]+/).filter(Boolean);

const localParts = (ms, timeZone) => {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone, hourCycle: "h23",
    year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit",
  }).formatToParts(new Date(ms));
  const p = Object.fromEntries(parts.map((x) => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, time: `${p.hour}:${p.minute}`, hour: Number(p.hour), second: p.second };
};
const offsetAt = (ms, timeZone) => {
  const p = localParts(ms, timeZone);
  return Date.parse(`${p.date}T${p.time}:${p.second}Z`) - ms;
};
// Local wall-clock time in a time zone -> UTC milliseconds
const toUtc = (date, minutes, timeZone) => {
  const wall = Date.parse(`${date}T00:00:00Z`) + minutes * MINUTE;
  const guess = wall - offsetAt(wall, timeZone);
  return wall - offsetAt(guess, timeZone);
};
const dayLabel = (date) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });

const [calendars, found] = await Promise.all([
  tools.listCalendars({}),
  tools.searchCandidates({ name: "Mensah" }),
]);

// The candidate
let kofis = found.filter((c) => words(c.name).includes("kofi"));
const exact = kofis.filter((c) => words(c.name).join(" ") === "kofi mensah");
if (exact.length > 0) kofis = exact;
const inProcess = kofis.filter((c) => c.stage !== "closed");
if (inProcess.length > 0) kofis = inProcess;
if (kofis.length === 0) {
  return { problem: "No candidate called Kofi Mensah found.", candidatesCalledMensah: found };
}
if (new Set(kofis.map((c) => c.timeZone)).size > 1) {
  return { problem: "There are several candidates called Kofi Mensah in different time zones.", candidates: kofis };
}
const kofi = kofis[0];

// The two calendars
const myCalendars = calendars.filter((c) => c.isMine);
const inesCalendars = calendars.filter((c) => !c.isMine && c.owner && words(c.owner.name).includes("ines"));
if (myCalendars.length === 0 || inesCalendars.length === 0) {
  return {
    problem: myCalendars.length === 0 ? "The user's own calendar was not found." : "No calendar of anybody called Ines is visible.",
    calendars: calendars.map((c) => ({ name: c.name, owner: c.owner && c.owner.name, isMine: c.isMine })),
  };
}

// Starts well before the week, so that long absences that began earlier are included
const busyTimes = async (calendar) => {
  const events = await tools.listEvents({ calendarId: calendar.id, from: "2026-04-01", to: "2026-04-25" });
  return events
    .filter((e) => e.status !== "cancelled" && e.showAs === "busy")
    .map((e) => e.allDay
      ? { start: toUtc(e.start.slice(0, 10), 0, calendar.timeZone), end: toUtc(e.end.slice(0, 10), 0, calendar.timeZone) }
      : { start: Date.parse(e.start), end: Date.parse(e.end) });
};
const busyOf = async (list) => (await Promise.all(list.map(busyTimes))).flat();

const inesByEmail = new Map();
for (const c of inesCalendars) {
  const key = c.owner.email.toLowerCase();
  if (!inesByEmail.has(key)) inesByEmail.set(key, { name: c.owner.name, email: c.owner.email, calendars: [] });
  inesByEmail.get(key).calendars.push(c);
}

const myBusy = await busyOf(myCalendars);
const results = [];
for (const ines of inesByEmail.values()) {
  const busy = [...myBusy, ...(await busyOf(ines.calendars))];
  const startTimes = [];
  for (const date of DAYS) {
    // The hour has to be over by 18:00, so the last start is 17:00
    for (let minutes = 9 * 60; minutes <= 17 * 60; minutes += 30) {
      const start = toUtc(date, minutes, OUR_ZONE);
      const end = start + HOUR;
      const his = localParts(start, kofi.timeZone);
      if (his.hour < 8) continue;
      if (busy.some((b) => b.start < end && b.end > start)) continue;
      const slot = { day: dayLabel(date), lisbonTime: localParts(start, OUR_ZONE).time, kofiTime: his.time };
      if (his.date !== date) slot.kofiDay = dayLabel(his.date);
      startTimes.push(slot);
    }
  }
  results.push({ ines: ines.name, inesEmail: ines.email, numberOfStartTimes: startTimes.length, startTimes });
}

return {
  candidate: { name: kofi.name, appliedFor: kofi.appliedFor, stage: kofi.stage, city: kofi.city, timeZone: kofi.timeZone },
  note: results.length > 1 ? "Several people called Ines have a calendar; there is one result for each of them." : undefined,
  results,
};
