async function readAll(key, loadPage) {
  const items = [];
  let page = 1;
  while (page) {
    const result = await loadPage(page);
    items.push(...result[key]);
    page = result.nextPage;
  }
  return items;
}

const issues = await tools.listIssues({});
const recent = issues.filter((issue) => issue.kind === "regular" && issue.sentAt >= "2026-10-15");

// An issue can go out shortly before its month starts, so the month in the title counts first.
const MONTH_NAMES = { October: "2026-10", November: "2026-11", December: "2026-12", January: "2027-01" };
function monthOf(issue) {
  const named = Object.keys(MONTH_NAMES).filter((name) => new RegExp(name, "i").test(issue.title));
  return named.length === 1 ? MONTH_NAMES[named[0]] : issue.sentAt.slice(0, 7);
}

let november = recent.find((issue) => monthOf(issue) === "2026-11");
let december = recent.find((issue) => monthOf(issue) === "2026-12");
if (!november || !december) {
  november = recent.find((issue) => issue.sentAt.startsWith("2026-11"));
  december = recent.find((issue) => issue.sentAt.startsWith("2026-12"));
}
if (!november || !december) {
  return { problem: "Could not find both regular issues", issuesSinceOctober: issues.filter((i) => i.sentAt >= "2026-10-01") };
}

const [novemberDeliveries, decemberDeliveries, employees, departments] = await Promise.all([
  readAll("deliveries", (page) => tools.listDeliveries({ issueId: november.id, page })),
  readAll("deliveries", (page) => tools.listDeliveries({ issueId: december.id, page })),
  readAll("employees", (page) => tools.listEmployees({ page })),
  tools.listDepartments({}),
]);

const departmentOf = new Map(employees.map((employee) => [employee.id, employee.departmentId]));
const departmentNames = new Map(departments.map((department) => [department.id, department.name]));

const newTally = () => ({ november: { arrived: 0, opened: 0 }, december: { arrived: 0, opened: 0 } });
const wholeHouse = newTally();
const byDepartment = new Map();

function count(deliveries, month) {
  for (const delivery of deliveries) {
    if (delivery.status !== "delivered") continue;
    const departmentId = departmentOf.get(delivery.employeeId) ?? "unknown";
    if (!byDepartment.has(departmentId)) byDepartment.set(departmentId, newTally());
    for (const tally of [byDepartment.get(departmentId), wholeHouse]) {
      tally[month].arrived += 1;
      if (delivery.openedAt !== null) tally[month].opened += 1;
    }
  }
}
count(novemberDeliveries, "november");
count(decemberDeliveries, "december");

const rate = ({ arrived, opened }) => (arrived > 0 ? (opened / arrived) * 100 : null);
// Adding 0 turns -0 into 0.
const oneDecimal = (value) => (value === null ? null : (Math.round(value * 10) / 10 + 0).toFixed(1));

function toRow(name, tally) {
  const before = rate(tally.november);
  const after = rate(tally.december);
  const change = before === null || after === null ? null : after - before;
  return {
    change,
    row: {
      department: name,
      novemberPercent: oneDecimal(before),
      decemberPercent: oneDecimal(after),
      changePoints: oneDecimal(change),
      novemberOpenedOfArrived: `${tally.november.opened}/${tally.november.arrived}`,
      decemberOpenedOfArrived: `${tally.december.opened}/${tally.december.arrived}`,
    },
  };
}

const rows = [...byDepartment]
  .map(([id, tally]) => toRow(departmentNames.get(id) ?? `Unknown department (${id})`, tally))
  // Biggest drop first, departments without a comparison last.
  .sort((a, b) => (a.change ?? Infinity) === (b.change ?? Infinity) ? 0 : (a.change ?? Infinity) - (b.change ?? Infinity))
  .map(({ row }) => row);

const describe = (issue, deliveries) => ({
  title: issue.title,
  sentAt: issue.sentAt,
  recipients: deliveries.length,
  bounced: deliveries.filter((delivery) => delivery.status === "bounced").length,
});

return {
  november: describe(november, novemberDeliveries),
  december: describe(december, decemberDeliveries),
  departments: rows,
  wholeHouse: toRow("Whole house", wholeHouse).row,
};
