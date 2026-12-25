const THIS_MONDAY = Date.parse("2026-05-18T00:00:00Z");
const NEXT_MONDAY = "2026-05-25";
const NEXT_SUNDAY = "2026-05-31";

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const dayName = (date) => {
  const d = new Date(`${date}T00:00:00Z`);
  return `${DAYS[d.getUTCDay()]} ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
};

// 1. Find Mrs Aldous's project or projects.
const allProjects = await tools.listProjects({});
let hers = allProjects.filter((p) => /\baldous\b/i.test(p.clientName));
const clientKey = (p) => p.clientEmail.trim().toLowerCase();
if (new Set(hers.map(clientKey)).size > 1) {
  const mrs = hers.filter((p) => /\bmrs\b/i.test(p.clientName));
  if (mrs.length > 0) hers = mrs;
}
if (hers.length === 0 || new Set(hers.map(clientKey)).size > 1) {
  return {
    found: false,
    reason: hers.length === 0 ? "No project has a client called Aldous." : "More than one client is called Aldous.",
    projects: (hers.length > 0 ? hers : allProjects).map((p) => ({ name: p.name, client: p.clientName, status: p.status })),
  };
}

const started = hers.filter((p) => p.status !== "enquiry");
const projects = started.length > 0 ? started : hers;
const hasActive = projects.some((p) => p.status === "active");

// 2. Sort her tasks into the three sections. Internal ones never leave this block.
const done = [];
const planned = [];
const decisions = [];
let internalLeftOut = 0;

const taskLists = await Promise.all(projects.map((p) => tools.listTasks({ projectId: p.id })));
projects.forEach((project, i) => {
  const where = projects.length > 1 ? { project: project.name } : {};
  const current = project.status === "active" || !hasActive;

  for (const task of taskLists[i]) {
    const doneThisWeek =
      task.status === "done" && task.completedAt !== null && Date.parse(task.completedAt) >= THIS_MONDAY;
    const day = task.plannedFor?.slice(0, 10) ?? null;
    const plannedNextWeek = task.status !== "done" && day !== null && day >= NEXT_MONDAY && day <= NEXT_SUNDAY;
    const needsDecision = task.status === "waiting_for_client" && current;
    if (!doneThisWeek && !plannedNextWeek && !needsDecision) continue;

    if (task.visibility !== "client") {
      internalLeftOut += 1;
      continue;
    }
    if (doneThisWeek) done.push({ ...where, title: task.title, completedAt: task.completedAt });
    if (plannedNextWeek) {
      planned.push({
        ...where,
        title: task.title,
        date: day,
        day: dayName(day),
        ...(task.status === "waiting_for_client" ? { onlyOnceSheHasDecided: true } : {}),
      });
    }
    if (needsDecision) decisions.push({ ...where, title: task.title, question: task.question });
  }
});

done.sort((a, b) => Date.parse(a.completedAt) - Date.parse(b.completedAt));
planned.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));

return {
  found: true,
  client: projects[0].clientName,
  projects: projects.map((p) => ({ name: p.name, status: p.status })),
  doneThisWeek: done.map(({ completedAt, ...rest }) => rest),
  plannedNextWeek: planned.map(({ date, ...rest }) => rest),
  needsHerDecision: decisions,
  internalTasksLeftOut: internalLeftOut,
};
