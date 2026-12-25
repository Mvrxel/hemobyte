const oldArrival = "2026-03-19";
const newArrival = "2026-03-26";

const plain = (text) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
// Keeps the matches if there are any, otherwise the whole list.
const narrow = (list, test) => {
  const hits = list.filter(test);
  return hits.length ? hits : list;
};

const [{ projects }, { workDays, holidays }] = await Promise.all([
  tools.listProjects({}),
  tools.getWorkCalendar({}),
]);

const found = narrow(
  projects.filter(
    (p) => p.status !== "finished" && plain(`${p.name} ${p.client} ${p.address}`).includes("bridge street"),
  ),
  (p) => /cafe|coffee/.test(plain(`${p.name} ${p.client}`)),
);
if (found.length !== 1) {
  return { changed: false, problem: "Could not tell which project is meant", candidates: found.length ? found : projects };
}
const project = found[0];
const { tasks } = await tools.listTasks({ projectId: project.id });
const byId = new Map(tasks.map((t) => [t.id, t]));

let deliveries = tasks.filter((t) => /\btiles?\b/i.test(t.title) && t.endOn === oldArrival);
deliveries = narrow(deliveries, (t) => /deliver|arriv/i.test(t.title));
deliveries = narrow(deliveries, (t) => /floor/i.test(t.title));
if (deliveries.length !== 1) {
  return {
    changed: false,
    problem: `Could not tell which task is the arrival of the floor tiles on ${oldArrival}`,
    project: project.name,
    tasks: tasks.map(({ title, status, startOn, endOn }) => ({ title, status, startOn, endOn })),
  };
}
const delivery = deliveries[0];

const dayNames = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
const closed = new Set(holidays.map((h) => h.date));
const isWorkDay = (day) => workDays.includes(dayNames[new Date(day).getUTCDay()]) && !closed.has(day);
// The next working day after a day, or with direction -1 the last one before it.
const stepWorkDay = (day, direction = 1) => {
  let result = day;
  do {
    result = new Date(Date.parse(result) + direction * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  } while (!isWorkDay(result));
  return result;
};
const moveWorkDays = (day, count, direction) => {
  let result = day;
  for (let i = 0; i < count; i++) result = stepWorkDay(result, direction);
  return result;
};

// Work out the whole new plan before anything is changed.
const plan = new Map([
  [
    delivery.id,
    { startOn: moveWorkDays(newArrival, delivery.workingDays - 1, -1), endOn: newArrival, moved: true },
  ],
]);
const alreadyStarted = [];
const datesFor = (task) => {
  if (plan.has(task.id)) return plan.get(task.id);
  const previous = task.dependsOn.filter((id) => byId.has(id)).map((id) => datesFor(byId.get(id)));
  let dates = { startOn: task.startOn, endOn: task.endOn, moved: false };
  // Tasks with enough slack stay where they are.
  if (previous.some((p) => p.moved && p.endOn >= task.startOn)) {
    if (task.status === "todo") {
      const lastEnd = previous.map((p) => p.endOn).sort().at(-1);
      const startOn = stepWorkDay(lastEnd);
      dates = { startOn, endOn: moveWorkDays(startOn, task.workingDays - 1, 1), moved: true };
    } else {
      alreadyStarted.push({ title: task.title, status: task.status, startOn: task.startOn, endOn: task.endOn });
    }
  }
  plan.set(task.id, dates);
  return dates;
};
tasks.forEach(datesFor);

const months = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const show = (day) => `${Number(day.slice(8))} ${months[Number(day.slice(5, 7)) - 1]}`;
const span = ({ startOn, endOn }) => (startOn === endOn ? show(startOn) : `${show(startOn)} to ${show(endOn)}`);

const moved = [];
const failed = [];
const toMove = tasks
  .filter((t) => plan.get(t.id).moved)
  .sort((a, b) => plan.get(a.id).startOn.localeCompare(plan.get(b.id).startOn));
for (const task of toMove) {
  const { startOn, endOn } = plan.get(task.id);
  const was = span(task);
  const now = span({ startOn, endOn });
  try {
    await tools.updateTask({ taskId: task.id, startOn, endOn });
  } catch (error) {
    failed.push({ title: task.title, step: "change the dates", wanted: now, error: error.message });
    continue;
  }
  moved.push({ title: task.title, assignee: task.assignee, was, now });
  try {
    await tools.addComment({
      taskId: task.id,
      text: `New dates: ${now} (was ${was}). The floor tiles are arriving on ${show(newArrival)} instead of ${show(oldArrival)}.`,
    });
  } catch (error) {
    failed.push({ title: task.title, step: "add the comment", error: error.message });
  }
}

const planEndsOn = tasks.map((t) => plan.get(t.id).endOn).sort().at(-1);
return {
  project: project.name,
  moved,
  failed,
  alreadyStartedSoNotMoved: alreadyStarted,
  notMoved: tasks
    .filter((t) => !plan.get(t.id).moved && t.status !== "done")
    .map((t) => ({ title: t.title, dates: span(t) })),
  opening: tasks
    .filter((t) => /\bopening\b|\bopens?\b/i.test(t.title))
    .map((t) => ({ title: t.title, was: span(t), now: span(plan.get(t.id)) })),
  planEndsOn,
  projectDueOn: project.dueOn,
  endsAfterDueDate: planEndsOn > project.dueOn,
};
