const [{ members }, { entries }] = await Promise.all([
  tools.listMembers({}),
  tools.getChoreLog({ from: "2026-02-01", to: "2026-02-28" }),
]);

// Credit goes to whoever really did the chore, not to the person whose turn it was.
const kids = members
  .filter((m) => m.role === "child")
  .map((kid) => ({
    name: kid.name,
    choresDone: entries.filter((e) => e.status === "done" && e.doneBy === kid.id).length,
  }))
  .sort((a, b) => b.choresDone - a.choresDone);

const most = kids.length > 0 ? kids[0].choresDone : 0;

return {
  month: "2026-02",
  kids,
  // More than one name means a tie.
  didTheMost: most > 0 ? kids.filter((k) => k.choresDone === most).map((k) => k.name) : [],
};
