const date = "2026-08-15";

const [report, shifts] = await Promise.all([tools.getDayReport({ date }), tools.listShifts({ date })]);

// Rob is the owner. Go by his name, so that a shift he did behind the bar is left out as well.
const names = (list) => [...new Set(list.map((shift) => shift.staffName))];
const owners = shifts.filter((shift) => shift.position === "owner");
let rob = names(owners.filter((shift) => /^rob(ert)?\b/i.test(shift.staffName.trim())));
if (rob.length === 0) rob = names(shifts.filter((shift) => /^rob\b/i.test(shift.staffName.trim())));
if (rob.length === 0 && names(owners).length === 1) rob = names(owners);

// Hours as whole ten-thousandths, so that the shares are worked out with integers.
const UNIT = 10000;
const unitsByName = new Map();
for (const shift of shifts) {
  if (shift.status !== "worked" || !shift.hoursWorked || rob.includes(shift.staffName)) continue;
  unitsByName.set(
    shift.staffName,
    (unitsByName.get(shift.staffName) ?? 0) + Math.round(shift.hoursWorked * UNIT),
  );
}

const cashCents = Math.round(report.tipsCash * 100);
const cardCents = Math.round(report.tipsCard * 100);
const tipsCents = cashCents + cardCents;
const totalUnits = [...unitsByName.values()].reduce((sum, units) => sum + units, 0);

// Shifts that may still need their hours entered; the split changes if they do.
const withoutHours = shifts
  .filter(
    (shift) =>
      !rob.includes(shift.staffName) &&
      (shift.status === "planned" || (shift.status === "worked" && shift.hoursWorked === null)),
  )
  .map(({ staffName, position, plannedStart, plannedEnd, status }) => ({
    staffName,
    position,
    plannedStart,
    plannedEnd,
    status,
  }));

if (totalUnits === 0) {
  return { date, problem: "No hours worked are recorded for that day", tips: tipsCents / 100, withoutHours };
}

const shares = [...unitsByName]
  .map(([name, units]) => ({
    name,
    hours: units / UNIT,
    sharePounds: Math.floor((tipsCents * units) / (totalUnits * 100)),
  }))
  .sort((a, b) => b.hours - a.hours || a.name.localeCompare(b.name));
const paidOut = shares.reduce((sum, share) => sum + share.sharePounds, 0);

return {
  date,
  tipsCash: cashCents / 100,
  tipsCard: cardCents / 100,
  tipsTotal: tipsCents / 100,
  totalHours: totalUnits / UNIT,
  shares,
  paidOut,
  leftForJar: (tipsCents - paidOut * 100) / 100,
  leftOut: rob,
  noShows: names(shifts.filter((shift) => shift.status === "no_show")),
  withoutHours,
};
