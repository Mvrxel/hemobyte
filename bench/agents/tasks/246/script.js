const projectName = "48 – The last lighthouse keepers";
const guest = "Ines Carvalho";
const episodeTitle = "The last lighthouse keepers";
const releaseDate = "2026-01-29";
const today = "2026-01-05";

const [templates, team, projects] = await Promise.all([
  tools.listTemplates({}),
  tools.listTeam({}),
  tools.listProjects({}),
]);

const existing = projects.filter((p) => p.name === projectName || /^\s*48\s*[–—-]/.test(p.name));
if (existing.length > 0) {
  return { created: false, reason: "There is already a project for episode 48.", existing };
}

// Find the episode checklist; do not guess between several that fit equally well.
let candidates = templates.filter((t) => /episode/i.test(t.name));
const exact = candidates.filter((t) => /^\s*episode(\s+checklist)?\s*$/i.test(t.name));
if (exact.length > 0) {
  candidates = exact;
} else if (candidates.length > 1) {
  const regular = candidates.filter((t) => !/\b(old|archived?|deprecated|copy|draft|bonus|trailer|special|mini)\b/i.test(t.name));
  if (regular.length > 0) candidates = regular;
}
if (candidates.length !== 1) {
  return {
    created: false,
    reason: candidates.length === 0 ? "No episode checklist found." : "Several checklists could be the episode checklist.",
    checklists: (candidates.length === 0 ? templates : candidates).map((t) => ({ name: t.name, taskCount: t.taskCount, updatedAt: t.updatedAt })),
  };
}
const template = await tools.getTemplate({ id: candidates[0].id });

const [year, month, day] = releaseDate.split("-").map(Number);
const dueDateFor = (offsetDays) => {
  const date = new Date(Date.UTC(year, month - 1, day + offsetDays));
  const weekday = date.getUTCDay();
  const daysBack = weekday === 6 ? 1 : weekday === 0 ? 2 : 0;
  date.setUTCDate(date.getUTCDate() - daysBack);
  return { dueDate: date.toISOString().slice(0, 10), movedToFriday: daysBack > 0 };
};

const fillIn = (text) => text.replace(/\{guest\}/gi, () => guest).replace(/\{title\}/gi, () => episodeTitle);

const planned = template.tasks.map((task) => {
  const people = team.filter((m) => m.active && m.roles.includes(task.role));
  // With nobody or several people in the role, the task stays unassigned and is reported.
  const assignee = people.length === 1 ? people[0] : null;
  const { dueDate, movedToFriday } = dueDateFor(task.offsetDays);
  return {
    task: {
      title: fillIn(task.title),
      assigneeId: assignee ? assignee.id : null,
      dueDate,
      estimatedMinutes: task.estimatedMinutes,
    },
    summary: {
      title: fillIn(task.title),
      role: task.role,
      assignee: assignee ? assignee.name : null,
      ...(assignee ? {} : { peopleWithThisRole: people.map((m) => m.name) }),
      dueDate,
      movedToFriday,
      alreadyPast: dueDate < today,
    },
  };
});

const project = await tools.createProject({ name: projectName, releaseDate });

// One batch after the other, so that the tasks keep the order of the checklist.
let tasksCreated = 0;
let error = null;
for (let i = 0; i < planned.length; i += 10) {
  const batch = planned.slice(i, i + 10);
  try {
    await tools.createTasks({ projectId: project.id, tasks: batch.map((p) => p.task) });
    tasksCreated += batch.length;
  } catch (e) {
    error = String((e && e.message) || e);
    break;
  }
}

return {
  created: true,
  project: { id: project.id, name: project.name, releaseDate: project.releaseDate },
  checklist: template.name,
  tasksInChecklist: planned.length,
  tasksCreated,
  error,
  tasks: planned.slice(0, tasksCreated).map((p) => p.summary),
  tasksNotCreated: planned.slice(tasksCreated).map((p) => p.summary),
};
