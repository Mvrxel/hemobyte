const TODAY = "2026-10-06";

const findings = new Map();
let page = 1;
let totalInSystem = 0;
while (page) {
  const result = await tools.listFindings({ page });
  for (const finding of result.findings) findings.set(finding.id, finding);
  totalInSystem = result.total;
  page = result.nextPage;
}

const newRow = (department) => ({
  department,
  high: 0,
  medium: 0,
  low: 0,
  total: 0,
  overdue: 0,
  withoutDueDate: 0,
});

const rows = new Map();
const totals = newRow("Total");
for (const finding of findings.values()) {
  if (finding.status !== "open") continue;
  if (!rows.has(finding.department)) rows.set(finding.department, newRow(finding.department));
  for (const row of [rows.get(finding.department), totals]) {
    row[finding.severity]++;
    row.total++;
    if (finding.dueDate === null) row.withoutDueDate++;
    else if (finding.dueDate < TODAY) row.overdue++; // due today is not overdue yet
  }
}

const departments = [...rows.values()].sort(
  (a, b) =>
    b.overdue - a.overdue ||
    b.total - a.total ||
    b.high - a.high ||
    a.department.localeCompare(b.department)
);

return {
  asOf: TODAY,
  departments,
  totals,
  findingsRead: findings.size,
  findingsInSystem: totalInSystem,
};
