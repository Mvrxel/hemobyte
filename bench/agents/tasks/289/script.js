const COST_CENTER = "4410";
const AMOUNT = 840000;
const TODAY = "2026-10-06";

const [approverList, absenceList] = await Promise.all([
  tools.listApprovers({ costCenter: COST_CENTER }),
  tools.listAbsences({ from: TODAY, to: TODAY }),
]);

const day = (value) => value.slice(0, 10);

// Absences that really cover today, by employee.
const absencesToday = new Map();
for (const absence of absenceList.absences) {
  if (day(absence.from) <= TODAY && day(absence.to) >= TODAY) {
    const list = absencesToday.get(absence.employeeId) ?? [];
    list.push({ type: absence.type, from: absence.from, to: absence.to });
    absencesToday.set(absence.employeeId, list);
  }
}

const isMaria = (approver) => approver.name.trim().toLowerCase() === "maria lindqvist";

const validToday = approverList.approvers.filter(
  (a) => day(a.validFrom) <= TODAY && (a.validTo === null || day(a.validTo) >= TODAY)
);
const highEnough = (a) => a.maxOrderAmount === null || a.maxOrderAmount >= AMOUNT;

// One person can have several authorizations, so keep the one with the highest limit.
const limitOf = (a) => (a.maxOrderAmount === null ? Infinity : a.maxOrderAmount);
const byEmployee = new Map();
for (const approver of validToday) {
  const known = byEmployee.get(approver.employeeId);
  if (!known || limitOf(approver) > limitOf(known)) byEmployee.set(approver.employeeId, approver);
}

const describe = (a) => ({
  name: a.name,
  title: a.title,
  email: a.email,
  maxOrderAmount: a.maxOrderAmount === null ? "no limit" : a.maxOrderAmount,
  authorizationEnds: a.validTo,
});

const others = [...byEmployee.values()]
  .filter((a) => !isMaria(a))
  .sort((a, b) => a.name.localeCompare(b.name));

const maria = approverList.approvers.find(isMaria);

return {
  costCenter: approverList.costCenter,
  costCenterName: approverList.costCenterName,
  orderAmount: AMOUNT,
  date: TODAY,
  canSignToday: others
    .filter((a) => highEnough(a) && !absencesToday.has(a.employeeId))
    .map(describe),
  allowedButAway: others
    .filter((a) => highEnough(a) && absencesToday.has(a.employeeId))
    .map((a) => ({ ...describe(a), absences: absencesToday.get(a.employeeId) })),
  limitTooLow: others.filter((a) => !highEnough(a)).map(describe),
  mariaLindqvist: maria
    ? { absencesToday: absencesToday.get(maria.employeeId) ?? [] }
    : "not among the approvers of this cost center",
};
