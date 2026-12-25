const FIRST_TUESDAY = "2026-09-08";
const CONCERT = "2026-12-12";
const FROM = "19:30";
const TO = "21:30";

const addDays = (day, n) => {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

const [calendars, { holidays }] = await Promise.all([
  Promise.all(
    ["2026-09", "2026-10", "2026-11", "2026-12"].map((month) =>
      tools.getHallCalendar({ month, room: "main_hall" })
    )
  ),
  tools.getSchoolHolidays({ schoolYear: "2026/27" }),
]);

const bookings = calendars
  .flatMap((c) => c.bookings)
  .filter((b) => b.room === "main_hall" && b.status === "confirmed");

// The choir's own booking of the rehearsal slot must not count as "hall taken".
const isOurs = (b) =>
  /\b(choir|choral|chorus|singers)\b/i.test(`${b.title} ${b.bookedBy}`) &&
  b.start.slice(11, 16) === FROM &&
  b.end.slice(11, 16) === TO;

const overlapping = (day) =>
  bookings.filter((b) => b.start < `${day}T${TO}` && b.end > `${day}T${FROM}`);
const conflictsOn = (day) => overlapping(day).filter((b) => !isOurs(b));
const holidayOn = (day) => holidays.find((h) => h.firstDay <= day && day <= h.lastDay);
const describe = (b) =>
  `${b.title} (${b.bookedBy}), ${b.start.slice(11, 16)}-${b.end.slice(11, 16)}`;

const rehearsals = [];
const weeksWithout = [];

for (let tuesday = FIRST_TUESDAY; tuesday < CONCERT; tuesday = addDays(tuesday, 7)) {
  const holiday = holidayOn(tuesday);
  if (holiday) {
    weeksWithout.push({ tuesday, reason: `school holiday: ${holiday.name}` });
    continue;
  }

  const tuesdayConflicts = conflictsOn(tuesday);
  if (tuesdayConflicts.length === 0) {
    rehearsals.push({ date: tuesday, weekday: "Tuesday", movedToThursday: false });
    continue;
  }

  const thursday = addDays(tuesday, 2);
  const thursdayHoliday = holidayOn(thursday);
  const thursdayConflicts = conflictsOn(thursday);
  if (!thursdayHoliday && thursdayConflicts.length === 0) {
    rehearsals.push({
      date: thursday,
      weekday: "Thursday",
      movedToThursday: true,
      tuesdayTakenBy: tuesdayConflicts.map(describe),
    });
  } else {
    weeksWithout.push({
      tuesday,
      reason: "hall taken on Tuesday, and Thursday does not work either",
      tuesdayTakenBy: tuesdayConflicts.map(describe),
      thursdayProblem: thursdayHoliday
        ? `school holiday: ${thursdayHoliday.name}`
        : thursdayConflicts.map(describe),
    });
  }
}

const rehearsalDays = new Set(rehearsals.map((r) => r.date));

return {
  count: rehearsals.length,
  thursdayCount: rehearsals.filter((r) => r.movedToThursday).length,
  rehearsals,
  weeksWithout,
  // Bookings on rehearsal days that were taken to be the choir's own, so not a conflict.
  countedAsOurOwnBooking: bookings
    .filter((b) => isOurs(b) && rehearsalDays.has(b.start.slice(0, 10)))
    .map((b) => `${b.start.slice(0, 10)}: ${describe(b)}`),
};
