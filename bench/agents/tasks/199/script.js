const period = "2026-11";
const today = "2026-12-04";

const loadTasks = async () => {
  const all = [];
  let page = 1;
  while (page !== null) {
    const result = await tools.listCloseTasks({ period, page });
    all.push(...result.tasks);
    page = result.nextPage;
  }
  return all;
};

const [{ companies }, tasks, { channels }] = await Promise.all([
  tools.listCompanies({}),
  loadTasks(),
  tools.listChannels({ includeArchived: false }),
]);

if (tasks.length === 0) {
  return { posted: false, reason: `The close checklist has no tasks for ${period}.` };
}

const daysLate = (task) => Math.round((Date.parse(today) - Date.parse(task.dueOn)) / 86400000);

const applicable = tasks.filter((t) => t.status !== "not_applicable");
// Tasks in review still need a second check, so they are not done and can be overdue.
const overdue = applicable.filter((t) => t.status !== "done" && t.dueOn < today);

const ownerIds = [...new Set(overdue.map((t) => t.ownerId).filter((id) => id !== null))];
const idBatches = [];
for (let i = 0; i < ownerIds.length; i += 10) idBatches.push(ownerIds.slice(i, i + 10));
const userResults = await Promise.all(idBatches.map((ids) => tools.getUsers({ ids })));
const nameById = new Map(userResults.flatMap((r) => r.users).map((u) => [u.id, u.name]));

const rows = companies
  .map((company) => {
    const own = applicable.filter((t) => t.companyCode === company.code);
    return {
      name: company.name,
      total: own.length,
      done: own.filter((t) => t.status === "done").length,
      overdue: overdue
        .filter((t) => t.companyCode === company.code)
        .sort((a, b) => a.dueOn.localeCompare(b.dueOn) || a.title.localeCompare(b.title)),
    };
  })
  .sort((a, b) => b.overdue.length - a.overdue.length || a.name.localeCompare(b.name));

const blocks = rows.map((row) => {
  const summary =
    row.total === 0 ? `${row.name}: no tasks apply` : `${row.name}: ${row.done} of ${row.total} tasks done`;
  const lines = row.overdue.map((t) => {
    const owner = t.ownerId === null ? "no owner" : nameById.get(t.ownerId) ?? "unknown owner";
    const days = daysLate(t);
    return `   • ${t.title} – ${owner}, ${days} ${days === 1 ? "day" : "days"} late`;
  });
  return [summary, ...lines].join("\n");
});

const text = [
  "November 2026 close: status on 4 December 2026",
  overdue.length === 0 ? "No overdue tasks." : `Overdue tasks: ${overdue.length}`,
  "",
  blocks.join("\n"),
].join("\n");

const simplify = (name) => name.toLowerCase().replace(/[^a-z0-9]/g, "");
const active = channels.filter((c) => !c.archived);
const exact = active.filter((c) => simplify(c.name) === "monthend");
const candidates = exact.length > 0 ? exact : active.filter((c) => simplify(c.name).includes("monthend"));

if (candidates.length !== 1) {
  return {
    posted: false,
    reason:
      candidates.length === 0
        ? "No active channel has a name with \"month-end\" in it."
        : "Several active channels could be the month-end channel.",
    channelChoices: (candidates.length > 0 ? candidates : active).map((c) => ({ id: c.id, name: c.name })),
    draft: text,
  };
}

const [channel] = candidates;
const { messageId } = await tools.postMessage({ channelId: channel.id, text });

return {
  posted: true,
  channel: channel.name,
  messageId,
  text,
  overdueInReview: overdue.filter((t) => t.status === "in_review").length,
  overdueWithoutOwner: overdue.filter((t) => t.ownerId === null).length,
};
