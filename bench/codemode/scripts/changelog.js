async ({ repo, from, to }) => {
  // Collect the commits between two tags and write release notes grouped by type
  const commits = [];
  for (let page = 1; ; page++) {
    const batch = await listCommits({ repo, from, to, page, perPage: 50 });
    commits.push(...batch);
    if (batch.length < 50) break;
  }

  const sections = { feat: "Features", fix: "Bug Fixes", perf: "Performance", docs: "Documentation" };
  const grouped = {};
  const breaking = [];
  const contributors = new Set();
  const pattern = /^(\w+)(?:\(([^)]+)\))?(!)?:\s*(.+)$/;

  for (const { sha, commit, author } of commits) {
    const [subject, ...body] = commit.message.split("\n");
    const match = subject.match(pattern);
    if (!match) continue;
    const [, type, scope, bang, description] = match;
    if (author?.login && !author.login.endsWith("[bot]")) contributors.add(author.login);
    const pr = description.match(/\(#(\d+)\)$/)?.[1];
    const entry = {
      scope: scope ?? null,
      text: description.replace(/\s*\(#\d+\)$/, ""),
      link: pr ? `[#${pr}](https://git.example.test/${repo}/pull/${pr})` : `\`${sha.slice(0, 7)}\``,
    };
    if (bang || body.some((line) => line.startsWith("BREAKING CHANGE:"))) breaking.push(entry);
    (grouped[type] ||= []).push(entry);
  }

  const format = ({ scope, text, link }) => `- ${scope ? `**${scope}:** ` : ""}${text} (${link})`;
  let notes = `# ${to}\n`;
  if (breaking.length) notes += `\n## ⚠ Breaking Changes\n\n${breaking.map(format).join("\n")}\n`;
  for (const [type, title] of Object.entries(sections)) {
    if (!grouped[type]?.length) continue;
    const entries = grouped[type].sort((a, b) => (a.scope ?? "").localeCompare(b.scope ?? ""));
    notes += `\n## ${title}\n\n${entries.map(format).join("\n")}\n`;
  }
  notes += `\nThanks to ${[...contributors].sort().map((c) => `@${c}`).join(", ")}\n`;

  const release = await createRelease({ repo, tag: to, body: notes });
  return { url: release.url, commits: commits.length, breaking: breaking.length, characters: notes.length };
}
