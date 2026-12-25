const SOURCE_NAMES = {
  careers_page: "Careers page",
  linkedin: "LinkedIn",
  indeed: "Indeed",
  employee_referral: "Employee referral",
  agency: "Agency",
  job_fair: "Job fair",
};

const applications = new Map();
let page = 1;
while (page !== null) {
  const result = await tools.listApplications({ submittedFrom: "2026-01-01", submittedTo: "2026-06-30", page });
  for (const application of result.applications) applications.set(application.id, application);
  page = result.nextPage;
}

const bySource = new Map();
const total = { source: "Total", applications: 0, hires: 0 };
let stillOpen = 0;
for (const application of applications.values()) {
  const source = application.source === null ? "Not recorded" : SOURCE_NAMES[application.source] ?? application.source;
  if (!bySource.has(source)) bySource.set(source, { source, applications: 0, hires: 0 });
  for (const row of [bySource.get(source), total]) {
    row.applications++;
    if (application.stage === "hired") row.hires++;
  }
  if (["new", "screening", "interview", "offer"].includes(application.stage)) stillOpen++;
}

const rate = (row) => (row.applications === 0 ? 0 : row.hires / row.applications);
const rows = [...bySource.values()].sort(
  (a, b) => rate(b) - rate(a) || b.applications - a.applications || a.source.localeCompare(b.source)
);

const cells = [
  ["Source", "Applications", "Hires", "Hire rate"],
  ...[...rows, total].map((row) => [
    row.source,
    String(row.applications),
    String(row.hires),
    `${(Math.round(rate(row) * 1000) / 10).toFixed(1)}%`,
  ]),
];
const widths = cells[0].map((_, column) => Math.max(...cells.map((line) => line[column].length)));
const lines = cells.map((line) =>
  line.map((cell, column) => (column === 0 ? cell.padEnd(widths[column]) : cell.padStart(widths[column]))).join("  ")
);
const rule = "-".repeat(lines[0].length);
const table = [lines[0], rule, ...lines.slice(1, -1), rule, lines[lines.length - 1]].join("\n");

return {
  period: "Applications submitted from 1 January to 30 June 2026",
  table,
  applicationsStillInProgress: stillOpen,
  sourcesWithoutApplications: Object.values(SOURCE_NAMES).filter((name) => !bySource.has(name)),
};
