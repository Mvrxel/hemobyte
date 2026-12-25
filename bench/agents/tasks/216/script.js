const [lists, family] = await Promise.all([tools.getLists({}), tools.getFamily({})]);

const active = lists.filter((list) => !list.archived);
let moveLists = active.filter((list) => /\bmov(e|es|ing)(?![a-z])/i.test(list.name));
if (moveLists.length === 0) {
  moveLists = active.filter((list) => /relocat|removal|new (house|home|flat|apartment|place)/i.test(list.name));
}
if (moveLists.length === 0) {
  return {
    problem: "No current list looks like it is about the move",
    lists: lists.map((list) => ({ name: list.name, archived: list.archived })),
  };
}

const items = (await Promise.all(moveLists.map((list) => tools.getItems({ listId: list.id })))).flat();
const open = items.filter((item) => item.doneAt === null);

const counts = new Map();
for (const item of open) {
  for (const memberId of new Set(item.assignedTo)) {
    counts.set(memberId, (counts.get(memberId) ?? 0) + 1);
  }
}

const names = new Map(family.map((member) => [member.id, member.name]));
const most = Math.max(0, ...counts.values());

return {
  // More than one entry means a tie.
  mostToDo: [...counts]
    .filter(([, jobs]) => jobs === most)
    .map(([memberId, jobs]) => ({ name: names.get(memberId) ?? `unknown member ${memberId}`, jobs })),
  listsCounted: moveLists.map((list) => list.name),
  openJobsInTotal: open.length,
  openJobsNobodyHasYet: open.filter((item) => item.assignedTo.length === 0).length,
};
