const from = "2026-03-02";
const to = "2026-03-08";

// People who left during or after the week still get their wages, so take everybody.
const [employees, shifts] = await Promise.all([
  tools.listEmployees({}),
  tools.listShifts({ from, to }),
]);
const byId = new Map(employees.map((e) => [e.id, e]));
const fullName = (e) => `${e.firstName} ${e.lastName}`;

const shiftsOf = new Map();
for (const shift of shifts) {
  if (!shiftsOf.has(shift.employeeId)) shiftsOf.set(shift.employeeId, []);
  shiftsOf.get(shift.employeeId).push(shift);
}

const people = employees
  .filter((e) => shiftsOf.has(e.id) || (e.status === "active" && e.startDate <= to))
  .sort((a, b) => a.lastName.localeCompare(b.lastName) || a.firstName.localeCompare(b.firstName));
const pays = await Promise.all(people.map((e) => tools.getPay({ employeeId: e.id })));

const round = (n, digits) => Number(n.toFixed(digits));
const sum = (numbers) => numbers.reduce((a, b) => a + b, 0);

const wages = [];
const notApproved = [];
const noApprovedHours = [];
const checkRate = [];
people.forEach((person, i) => {
  const pay = pays[i];
  const own = shiftsOf.get(person.id) ?? [];

  // Only the current pay is available. For shifts before it started, another rate may have applied.
  if (own.some((s) => s.date < pay.effectiveFrom)) {
    checkRate.push({
      name: fullName(person),
      currentPay: `£${pay.amount} ${pay.type === "hourly" ? "per hour" : "per year"}`,
      appliesFrom: pay.effectiveFrom,
      includedInWages: pay.type === "hourly",
    });
  }
  if (pay.type !== "hourly") return;

  const counts = (s) => s.status === "approved" && s.hours !== null;
  const manager = person.managerId ? byId.get(person.managerId) : null;
  for (const s of own.filter((shift) => !counts(shift))) {
    notApproved.push({
      name: fullName(person),
      date: s.date,
      clockIn: s.clockIn,
      clockOut: s.clockOut,
      hours: s.hours,
      manager: manager ? fullName(manager) : null,
      managerEmail: manager?.email ?? null,
      managerHasLeft: manager?.status === "left",
    });
  }

  const approved = own.filter(counts);
  if (!approved.length) {
    noApprovedHours.push(fullName(person));
    return;
  }
  const hours = round(sum(approved.map((s) => s.hours)), 4);
  const overtime = Math.max(0, hours - 40);
  const paidHours = hours - overtime + overtime * 1.5;
  wages.push({
    name: fullName(person),
    hourlyRate: pay.amount,
    hours: round(hours, 2),
    overtimeHours: round(overtime, 2),
    grossPay: Math.round(round(paidHours * pay.amount * 100, 4)) / 100,
  });
});

return {
  week: `${from} to ${to}`,
  wages,
  total: {
    people: wages.length,
    hours: round(sum(wages.map((w) => w.hours)), 2),
    overtimeHours: round(sum(wages.map((w) => w.overtimeHours)), 2),
    grossPay: round(sum(wages.map((w) => w.grossPay)), 2),
  },
  notApproved,
  hourlyPaidWithoutApprovedHours: noApprovedHours,
  shiftsBeforeCurrentPayStarted: checkRate,
};
