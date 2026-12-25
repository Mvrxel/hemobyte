const [people, projects] = await Promise.all([tools.listPeople({}), tools.listProjects({})]);

const findByFirstName = (firstName) => {
  const wanted = firstName.toLowerCase();
  const words = (person) => person.name.toLowerCase().split(/[\s,]+/).filter(Boolean);
  const byFirst = people.filter((p) => words(p)[0] === wanted);
  return byFirst.length ? byFirst : people.filter((p) => words(p).includes(wanted));
};

const candidates = { Jonas: findByFirstName("Jonas"), Mira: findByFirstName("Mira"), Pavel: findByFirstName("Pavel") };
const unclear = Object.entries(candidates).filter(([, found]) => found.length !== 1);
if (unclear.length) {
  return {
    problem: "Could not tell who is meant, nothing was changed",
    people: unclear.map(([name, found]) => ({ name, found: found.map((p) => ({ name: p.name, email: p.email })) })),
  };
}
const [jonas, mira, pavel] = [candidates.Jonas[0], candidates.Mira[0], candidates.Pavel[0]];

const clientName = (project) => project.client.trim().toLowerCase();
const exact = projects.filter((p) => clientName(p) === "keller medical");
const kellerProjects = exact.length ? exact : projects.filter((p) => clientName(p).includes("keller medical"));
if (!kellerProjects.length) {
  return {
    problem: "No project for a client called Keller Medical, nothing was changed",
    clients: [...new Set(projects.map((p) => p.client))].sort(),
  };
}
const kellerIds = new Set(kellerProjects.map((p) => p.id));
const projectById = new Map(projects.map((p) => [p.id, p]));

// Read all pages before anything is changed, because reassigned tasks drop out of this list and shift the pages.
async function listOpenTasksOfJonas() {
  const tasks = new Map();
  let page = 1;
  while (page !== null) {
    const result = await tools.listTasks({ assigneeId: jonas.id, open: true, page });
    for (const task of result.tasks) tasks.set(task.id, task);
    page = result.nextPage;
  }
  return [...tasks.values()];
}

const handedOver = [];
const notReassigned = [];
const commentMissing = [];
const handled = new Set();

// Look again after each round, in case a task was added or slipped between two pages in the meantime.
while (true) {
  const tasks = (await listOpenTasksOfJonas()).filter((task) => !handled.has(task.id));
  if (!tasks.length) break;

  for (const task of tasks) {
    handled.add(task.id);
    const receiver = kellerIds.has(task.projectId) ? pavel : mira;
    const project = projectById.get(task.projectId);
    const row = { id: task.id, title: task.title, client: project?.client ?? null, dueOn: task.dueOn, to: receiver.name };

    try {
      await tools.updateTask({ id: task.id, assigneeId: receiver.id });
    } catch (error) {
      notReassigned.push({ ...row, error: String(error?.message ?? error) });
      continue;
    }
    handedOver.push(row);

    try {
      await tools.addComment({ taskId: task.id, text: "Handed over from Jonas." });
    } catch (error) {
      commentMissing.push({ ...row, error: String(error?.message ?? error) });
    }
  }
}

return {
  from: jonas.name,
  counts: {
    [mira.name]: handedOver.filter((t) => t.to === mira.name).length,
    [pavel.name]: handedOver.filter((t) => t.to === pavel.name).length,
  },
  kellerProjects: kellerProjects.map((p) => ({ name: p.name, client: p.client })),
  handedOver,
  notReassigned,
  commentMissing,
};
