const { tags } = await tools.listTags({});
const lastRelease = tags.find((tag) => tag.name.trim().replace(/^v/i, "") === "2.3.1");
if (!lastRelease) {
  return { problem: "There is no tag for version 2.3.1.", tags: tags.map((tag) => tag.name) };
}

const commits = [];
let page = 1;
while (page) {
  const result = await tools.listCommits({ after: lastRelease.name, page });
  commits.push(...result.commits);
  page = result.nextPage;
}

const knownKinds = ["feat", "fix", "chore", "docs", "refactor", "style", "test"];
const idsInRange = new Set(commits.map((commit) => commit.id));
const takenBack = new Set();
const added = [];
const fixed = [];
const leftOutAsTakenBack = [];
const takenBackFromEarlierVersions = [];
const notFollowingTheGuide = [];

// Newest first, so a commit that was taken back is known as such before we get to it.
// A revert that was itself taken back has no effect, which brings the original change back in.
for (const commit of commits) {
  const lines = commit.message.trim().split(/\r?\n/).map((line) => line.trim());
  const firstLine = lines[0];

  if (takenBack.has(commit.id)) {
    leftOutAsTakenBack.push(firstLine);
    continue;
  }

  if (/^Revert\s+"/i.test(firstLine)) {
    const ids = [...commit.message.matchAll(/This reverts commit\s+(\w+)/gi)].map((match) => match[1]);
    if (ids.length === 0) notFollowingTheGuide.push(firstLine);
    for (const id of ids) {
      takenBack.add(id);
      if (!idsInRange.has(id)) takenBackFromEarlierVersions.push(firstLine);
    }
    continue;
  }

  if (/^Merge\b/i.test(firstLine)) continue;

  const parts = firstLine.match(/^(\w+)\s*(?:\([^)]*\))?\s*!?\s*:\s*(.+)$/);
  const kind = parts ? parts[1].toLowerCase() : null;
  if (!knownKinds.includes(kind)) {
    notFollowingTheGuide.push(firstLine);
    continue;
  }
  if (kind !== "feat" && kind !== "fix") continue;

  const issue = lines.length > 1 ? lines[lines.length - 1].match(/^(?:closes|fixes)\s+#(\d+)/i) : null;
  const line = parts[2].trim() + (issue ? ` (#${issue[1]})` : "");
  (kind === "feat" ? added : fixed).push(line);
}

const section = (title, lines) => (lines.length > 0 ? [`${title}\n${lines.map((line) => `- ${line}`).join("\n")}`] : []);

return {
  since: { tag: lastRelease.name, taggedAt: lastRelease.taggedAt },
  commitsRead: commits.length,
  releaseNotes: [...section("New", added), ...section("Fixed", fixed)].join("\n\n"),
  leftOutAsTakenBack,
  // Changes that were already in 2.3.1 or before and have been removed since then.
  takenBackFromEarlierVersions,
  // Not in the notes, because their first line does not say what kind of change they are.
  notFollowingTheGuide,
};
