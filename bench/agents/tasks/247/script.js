const weekStart = "2026-03-09";
const weekEnd = "2026-03-15";
const targetStart = "2026-03-16";
const targetEnd = "2026-04-05";
const closedDays = ["2026-04-03", "2026-04-05"];

const addDays = (day, count) => {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + count);
  return date.toISOString().slice(0, 10);
};
const weekdayOf = (day) =>
  ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][new Date(`${day}T00:00:00Z`).getUTCDay()];

const [employees, thisWeek, alreadyInRota, timeOff] = await Promise.all([
  tools.listEmployees({}),
  tools.listShifts({ from: weekStart, to: weekEnd }),
  tools.listShifts({ from: targetStart, to: targetEnd }),
  tools.listTimeOff({ from: targetStart, to: targetEnd }),
]);

const employeeById = new Map(employees.map((e) => [e.id, e]));
const approved = timeOff.filter((t) => t.status === "approved");
const source = thisWeek.filter((s) => s.status !== "cancelled");

// Shifts that are in the target weeks already, so that the same one is not put in twice.
const keyOf = (s) => [s.date, s.startsAt, s.endsAt, s.area, s.employeeId ?? ""].join("|");
const existing = new Map();
for (const shift of alreadyInRota) {
  if (shift.status !== "cancelled") existing.set(keyOf(shift), (existing.get(keyOf(shift)) ?? 0) + 1);
}

const plan = [];
let skippedOnClosedDays = 0;
for (const week of [1, 2, 3]) {
  for (const shift of source) {
    const date = addDays(shift.date, 7 * week);
    if (closedDays.includes(date)) {
      skippedOnClosedDays++;
      continue;
    }

    const employee = shift.employeeId === null ? null : employeeById.get(shift.employeeId);
    const away = approved.find((t) => t.employeeId === shift.employeeId && t.firstDay <= date && date <= t.lastDay);
    let withoutNameBecause = null;
    if (away) withoutNameBecause = `approved time off (${away.type})`;
    else if (employee && !employee.active) withoutNameBecause = "no longer an active employee";

    const input = {
      date,
      startsAt: shift.startsAt,
      endsAt: shift.endsAt,
      employeeId: withoutNameBecause ? null : shift.employeeId,
      area: shift.area,
      breakMinutes: shift.breakMinutes,
      status: "draft",
    };
    const left = existing.get(keyOf(input)) ?? 0;
    if (left > 0) existing.set(keyOf(input), left - 1);

    plan.push({
      week,
      input,
      withoutNameBecause,
      wasOpenAlready: shift.employeeId === null,
      alreadyThere: left > 0,
      error: null,
      summary: {
        date,
        weekday: weekdayOf(date),
        startsAt: shift.startsAt,
        endsAt: shift.endsAt,
        area: shift.area,
        usually: shift.employeeId === null ? null : employee ? employee.name : shift.employeeId,
      },
    });
  }
}

// A shift that cannot be added must not stop the others.
const toCreate = plan.filter((p) => !p.alreadyThere);
for (let i = 0; i < toCreate.length; i += 5) {
  await Promise.all(
    toCreate.slice(i, i + 5).map(async (p) => {
      try {
        await tools.createShift(p.input);
      } catch (e) {
        p.error = String((e && e.message) || e);
      }
    })
  );
}

const created = toCreate.filter((p) => p.error === null);
const inRota = plan.filter((p) => p.error === null);

return {
  shiftsThisWeek: source.length,
  draftsCreated: created.length,
  draftsCreatedPerWeek: [1, 2, 3].map((week) => ({
    weekFrom: addDays(weekStart, 7 * week),
    created: created.filter((p) => p.week === week).length,
  })),
  skippedOnClosedDays,
  needsCover: inRota
    .filter((p) => p.withoutNameBecause)
    .map((p) => ({ ...p.summary, reason: p.withoutNameBecause })),
  // Open this week too, so they were copied without a name.
  copiedOpenShifts: inRota.filter((p) => p.wasOpenAlready).map((p) => p.summary),
  alreadyInRotaNotAddedAgain: plan.filter((p) => p.alreadyThere).map((p) => p.summary),
  couldNotBeAdded: toCreate.filter((p) => p.error !== null).map((p) => ({ ...p.summary, error: p.error })),
};
