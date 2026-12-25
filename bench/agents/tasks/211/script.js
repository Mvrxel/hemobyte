const { groups } = await tools.listGroups({});
const wanted = "saturday coders";
const nameOf = (group) => group.name.trim().toLowerCase();
let matches = groups.filter((group) => nameOf(group) === wanted);
if (matches.length === 0) matches = groups.filter((group) => nameOf(group).includes(wanted));
if (matches.length !== 1) {
  return {
    problem: matches.length === 0 ? "No group called Saturday Coders" : "Several groups match Saturday Coders",
    groups: (matches.length === 0 ? groups : matches).map(({ name, leaders, room }) => ({ name, leaders, room })),
  };
}
const group = matches[0];

async function loadSubmissions() {
  const all = [];
  let page = 1;
  while (page != null) {
    const result = await tools.listSubmissions({ groupId: group.id, page });
    all.push(...result.submissions);
    page = result.nextPage;
  }
  return all;
}

const [{ members }, submissions] = await Promise.all([
  tools.listGroupMembers({ groupId: group.id }),
  loadSubmissions(),
]);

const progress = new Map(
  members
    .filter((member) => member.status === "active")
    .map((member) => [member.id, { member, solved: new Set(), last: null }]),
);

for (const submission of submissions) {
  const entry = progress.get(submission.memberId);
  if (!entry) continue;
  if (entry.last === null || submission.submittedAt > entry.last) entry.last = submission.submittedAt;
  const inCourse = submission.exerciseNumber >= 1 && submission.exerciseNumber <= group.exerciseCount;
  if (submission.result === "passed" && inCourse) entry.solved.add(submission.exerciseNumber);
}

const children = [...progress.values()]
  .map(({ member, solved, last }) => ({
    name: `${member.firstName} ${member.lastName}`,
    solved: solved.size,
    outOf: group.exerciseCount,
    // null: has never handed anything in
    lastHandedInOn: last === null ? null : last.slice(0, 10),
  }))
  // Fewest solved first; on a tie, the child who has been quiet the longest.
  .sort(
    (a, b) =>
      a.solved - b.solved ||
      (a.lastHandedInOn ?? "").localeCompare(b.lastHandedInOn ?? "") ||
      a.name.localeCompare(b.name),
  );

return { group: group.name, exerciseCount: group.exerciseCount, children };
