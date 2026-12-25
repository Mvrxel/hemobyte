const NAME = "Marta Lindqvist";
const COMMENT = "Handed over from Marta Lindqvist, on leave from 1 June";
const OPEN = new Set(["todo", "in_progress", "blocked"]);

const message = (error) => String(error?.message ?? error);

// A 503 means that nothing was changed, so the same call can be repeated safely.
const withRetry = async (call) => {
  for (let attempt = 1; ; attempt++) {
    try {
      return await call();
    } catch (error) {
      if (attempt >= 10 || !message(error).includes("503")) throw error;
      await new Promise((resolve) => setTimeout(resolve, 100 * attempt));
    }
  }
};

const { people } = await withRetry(() => tools.findPeople({ name: NAME }));
const exact = people.filter((p) => p.name.trim().toLowerCase() === NAME.toLowerCase());
const candidates = exact.length > 0 ? exact : people;
if (candidates.length !== 1) {
  return {
    problem: candidates.length === 0 ? `${NAME} was not found.` : `More than one person matches ${NAME}.`,
    changed: "nothing",
    people: candidates,
  };
}
const marta = candidates[0];

// Read all pages before changing anything, because reassigned tasks drop out of this list.
const openTasks = new Map();
let page = 1;
let totalPages = 1;
do {
  const res = await withRetry(() => tools.listTasks({ assigneeId: marta.id, page }));
  for (const task of res.tasks) if (OPEN.has(task.status)) openTasks.set(task.id, task);
  totalPages = res.totalPages;
  page += 1;
} while (page <= totalPages);

const projects = new Map();
await Promise.all(
  [...new Set([...openTasks.values()].map((t) => t.projectId))].map(async (projectId) => {
    try {
      projects.set(projectId, { project: await withRetry(() => tools.getProject({ projectId })) });
    } catch (error) {
      projects.set(projectId, { error: message(error) });
    }
  }),
);

const noDeputy = [];
const failed = [];
const movedWithoutComment = [];
const movedByDeputy = new Map();

for (const task of openTasks.values()) {
  const { project, error } = projects.get(task.projectId);
  const info = {
    taskId: task.id,
    title: task.title,
    project: project?.name ?? task.projectId,
    status: task.status,
    priority: task.priority,
    dueDate: task.dueDate,
  };
  if (!project) {
    failed.push({ ...info, reason: `project could not be read: ${error}` });
    continue;
  }
  if (!project.deputyId) {
    noDeputy.push(info);
    continue;
  }
  if (project.deputyId === marta.id) {
    noDeputy.push({ ...info, note: "Marta herself is the deputy" });
    continue;
  }

  try {
    await withRetry(() => tools.updateTask({ taskId: task.id, assigneeId: project.deputyId }));
  } catch (e) {
    failed.push({ ...info, reason: `could not be reassigned: ${message(e)}` });
    continue;
  }
  if (!movedByDeputy.has(project.deputyId)) movedByDeputy.set(project.deputyId, []);
  movedByDeputy.get(project.deputyId).push(info);

  try {
    await withRetry(() => tools.addComment({ taskId: task.id, text: COMMENT }));
  } catch (e) {
    movedWithoutComment.push({ ...info, reason: message(e) });
  }
}

// The directory can only be searched by name, so look the deputies up with very broad searches.
const names = new Map();
for (const text of ["", "a", "e", "i", "o", "u", "y"]) {
  if ([...movedByDeputy.keys()].every((id) => names.has(id))) break;
  try {
    const res = await withRetry(() => tools.findPeople({ name: text }));
    for (const person of res.people) names.set(person.id, person.name);
  } catch {
    // The names are only for the report; the next search may still find them.
  }
}

return {
  person: { name: marta.name, team: marta.team, title: marta.title },
  openTasks: openTasks.size,
  movedTotal: [...movedByDeputy.values()].reduce((sum, tasks) => sum + tasks.length, 0),
  deputies: [...movedByDeputy]
    .map(([id, tasks]) => ({
      deputy: names.get(id) ?? id,
      taskCount: tasks.length,
      tasks: tasks.map(({ taskId, title, project }) => ({ taskId, title, project })),
    }))
    .sort((a, b) => b.taskCount - a.taskCount),
  notMovedNoDeputy: noDeputy,
  failed,
  movedWithoutComment,
};
