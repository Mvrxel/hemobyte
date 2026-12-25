const FIRST_DAY = "2026-06-01";
const LAST_DAY = "2026-06-14";
const REQUIRED_MINUTES = 11 * 60;

// One day more on either side, for the rest before the first shift and after the last one.
const { shifts } = await tools.listShifts({ from: "2026-05-31", to: "2026-06-15" });
const worked = shifts.filter((shift) => shift.status !== "cancelled");

const startDay = (shift) => shift.startsAt.slice(0, 10);
const inPeriod = (shift) => startDay(shift) >= FIRST_DAY && startDay(shift) <= LAST_DAY;

const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const localTime = (iso) => `${weekdays[new Date(`${iso.slice(0, 10)}T00:00:00Z`).getUTCDay()]} ${iso.slice(0, 10)} ${iso.slice(11, 16)}`;
const describe = (shift) => ({ area: shift.area, from: localTime(shift.startsAt), to: localTime(shift.endsAt) });

const byEmployee = new Map();
for (const shift of worked) {
  if (!byEmployee.has(shift.employeeId)) byEmployee.set(shift.employeeId, []);
  byEmployee.get(shift.employeeId).push(shift);
}

const tooShort = [];
const tooShortAtTheEdges = [];
let restsChecked = 0;

for (const own of byEmployee.values()) {
  own.sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
  let previous = own[0];

  for (const next of own.slice(1)) {
    const minutesOff = Math.round((Date.parse(next.startsAt) - Date.parse(previous.endsAt)) / 60000);
    const bothInPeriod = inPeriod(previous) && inPeriod(next);
    if (bothInPeriod) restsChecked++;

    if (minutesOff < REQUIRED_MINUTES && (inPeriod(previous) || inPeriod(next))) {
      const minutes = Math.max(0, minutesOff);
      (bothInPeriod ? tooShort : tooShortAtTheEdges).push({
        employee: next.employeeName,
        employeeId: next.employeeId,
        finished: describe(previous),
        startedAgain: describe(next),
        timeOff: `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, "0")} min`,
        hoursOff: Math.round((minutes / 60) * 100) / 100,
        sameDay: startDay(previous) === startDay(next),
        ...(minutesOff < 0 && { shiftsOverlapByMinutes: -minutesOff }),
        sortKey: Date.parse(next.startsAt),
      });
    }

    // If shifts overlap, the time off begins when the later one of the two ends.
    if (Date.parse(next.endsAt) > Date.parse(previous.endsAt)) previous = next;
  }
}

const inOrder = (rows) => rows.sort((a, b) => a.sortKey - b.sortKey).map(({ sortKey, ...row }) => row);

return {
  everybodyHad11Hours: tooShort.length === 0,
  employeesChecked: new Set(worked.filter(inPeriod).map((shift) => shift.employeeId)).size,
  shiftsWorked: worked.filter(inPeriod).length,
  restsChecked,
  tooShort: inOrder(tooShort),
  // One of the two shifts was on 31 May or is on 15 June.
  tooShortAtTheEdges: inOrder(tooShortAtTheEdges),
};
