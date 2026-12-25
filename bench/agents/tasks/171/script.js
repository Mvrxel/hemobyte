const MONTH = "2026-02";
const MONTH_END = "2026-02-28";

const readActiveProjects = async () => {
  const all = new Map();
  let page = 1;
  while (page) {
    const result = await tools.listProjects({ status: "active", page });
    for (const project of result.projects) all.set(project.id, project);
    page = result.nextPage;
  }
  return [...all.values()];
};

const [projects, { reports }] = await Promise.all([
  readActiveProjects(),
  tools.listStatusReports({ month: MONTH }),
]);

const submitted = new Set(reports.filter((r) => r.state === "submitted").map((r) => r.projectId));
const drafts = new Set(reports.filter((r) => r.state === "draft").map((r) => r.projectId));

const withoutReport = projects.filter((p) => !submitted.has(p.id));
// A project that only started in March has nothing to report for February.
const missing = withoutReport.filter((p) => p.startDate.slice(0, 10) <= MONTH_END);
const startedAfterFebruary = withoutReport.filter((p) => p.startDate.slice(0, 10) > MONTH_END);

const byManager = new Map();
for (const project of missing) {
  if (!byManager.has(project.managerId)) byManager.set(project.managerId, []);
  byManager.get(project.managerId).push(project);
}

const results = await Promise.all(
  [...byManager].map(async ([managerId, managerProjects]) => {
    const projectNames = managerProjects.map((p) => p.name);

    let person;
    try {
      person = await tools.getPerson({ personId: managerId });
    } catch (error) {
      return { sent: false, managerId, projects: projectNames, error: `Not found in the directory: ${error.message}` };
    }

    const several = managerProjects.length > 1;
    const body = [
      `Hello ${person.firstName},`,
      "",
      `The status reports for February were due last Friday, 6 March. We have not received ${several ? "the reports for these projects" : "the report for this project"} yet:`,
      "",
      ...managerProjects.map(
        (p) => `- ${p.name}${drafts.has(p.id) ? " (a draft has been started, but it has not been submitted)" : ""}`,
      ),
      "",
      `Please submit the February ${several ? "reports" : "report"} by this Thursday, 12 March.`,
      "",
      "Thank you and kind regards,",
      "Project Office",
    ].join("\n");

    const recipient = {
      name: `${person.firstName} ${person.lastName}`,
      email: person.email,
      department: person.department,
      projects: projectNames,
    };
    try {
      await tools.sendEmail({
        to: person.email,
        subject: `Missing status ${several ? "reports" : "report"} for February: please submit by 12 March`,
        body,
      });
      return { sent: true, ...recipient };
    } catch (error) {
      return { sent: false, ...recipient, error: error.message };
    }
  }),
);

return {
  activeProjects: projects.length,
  projectsWithMissingReport: missing.length,
  emailed: results.filter((r) => r.sent),
  notDelivered: results.filter((r) => !r.sent),
  notAskedBecauseStartedAfterFebruary: startedAfterFebruary.map((p) => ({
    project: p.name,
    startDate: p.startDate,
  })),
};
