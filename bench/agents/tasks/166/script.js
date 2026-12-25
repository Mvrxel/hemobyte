const { projects } = await tools.listProjects({});

// Find the project and the exact name of its version 5.3
const nameHas = (p, words) => words.every((w) => p.name.toLowerCase().includes(w));
let candidates = projects.filter((p) => nameHas(p, ["building", "permit", "portal"]));
if (candidates.length === 0) candidates = projects.filter((p) => nameHas(p, ["permit"]));

const findVersion = (p) =>
  p.versions.find((v) => v.trim() === "5.3") ??
  p.versions.find((v) => /^\D*5\.3(?:\.0)*$/.test(v.trim())) ??
  p.versions.find((v) => /^\D*5\.3(?:\.0)*(?![\d.])/.test(v.trim()));

let matches = candidates
  .map((project) => ({ project, version: findVersion(project) }))
  .filter((m) => m.version !== undefined);
if (matches.length > 1) {
  const exact = matches.filter((m) => m.project.name.trim().toLowerCase() === "building permit portal");
  if (exact.length === 1) matches = exact;
}
if (matches.length !== 1) {
  return {
    problem:
      matches.length === 0
        ? "No building permit portal project with a version 5.3 was found"
        : "Several projects match and have a version 5.3",
    candidates: (matches.length > 0 ? matches.map((m) => m.project) : candidates).map((p) => ({
      key: p.key,
      name: p.name,
      versions: p.versions,
    })),
    allProjects: projects.map((p) => `${p.key}: ${p.name}`),
  };
}
const { project, version } = matches[0];

const readPullRequests = async (repository, state) => {
  const all = [];
  let page = 1;
  while (page) {
    const result = await tools.listPullRequests({ repository, state, page });
    all.push(...result.pullRequests);
    page = result.nextPage;
  }
  return all;
};

// The issue status is set by hand, so "done" tickets are checked as well. Only cancelled ones are left out.
const statuses = ["todo", "in_progress", "in_review", "done"];
const [issueResults, repoResults] = await Promise.all([
  Promise.all(
    statuses.map((status) => tools.searchIssues({ projectKey: project.key, fixVersion: version, status })),
  ),
  Promise.all(
    project.repositories.map(async (repository) => {
      try {
        const [open, merged] = await Promise.all([
          readPullRequests(repository, "open"),
          readPullRequests(repository, "merged"),
        ]);
        return { repository, pullRequests: [...open, ...merged] };
      } catch (error) {
        return { repository, pullRequests: [], error: error.message };
      }
    }),
  ),
]);

const issues = issueResults.flatMap((r) => r.issues);
const issuesNotReturned = issueResults.reduce((sum, r) => sum + Math.max(0, r.total - r.issues.length), 0);

const pullsByIssue = new Map();
for (const pr of repoResults.flatMap((r) => r.pullRequests)) {
  for (const key of new Set(pr.linkedIssues.map((k) => k.toUpperCase()))) {
    if (!pullsByIssue.has(key)) pullsByIssue.set(key, []);
    pullsByIssue.get(key).push(pr);
  }
}

const withOpenPullRequest = [];
const withoutAnyPullRequest = [];
const mergedButTicketNotDone = [];
let completelyMerged = 0;

const keyNumber = (key) => Number(key.split("-").pop());
for (const issue of [...issues].sort((a, b) => keyNumber(a.key) - keyNumber(b.key))) {
  const pulls = pullsByIssue.get(issue.key.toUpperCase()) ?? [];
  const open = pulls.filter((pr) => pr.state === "open");
  const merged = pulls.filter((pr) => pr.state === "merged");
  const row = {
    key: issue.key,
    title: issue.title,
    type: issue.type,
    priority: issue.priority,
    ticketStatus: issue.status,
    assignee: issue.assignee,
  };

  if (open.length > 0) {
    withOpenPullRequest.push({
      ...row,
      openPullRequests: open.map((pr) => ({
        repository: pr.repository,
        number: pr.number,
        title: pr.title,
        author: pr.author,
        draft: pr.draft,
        createdAt: pr.createdAt,
      })),
      alreadyMerged: merged.map((pr) => `${pr.repository}#${pr.number}`),
    });
  } else if (merged.length === 0) {
    withoutAnyPullRequest.push(row);
  } else {
    completelyMerged += 1;
    if (issue.status !== "done") {
      mergedButTicketNotDone.push({
        ...row,
        mergedPullRequests: merged.map((pr) => `${pr.repository}#${pr.number}`),
      });
    }
  }
}

return {
  project: `${project.key}: ${project.name}`,
  version,
  ticketsChecked: issues.length,
  completelyMerged,
  notCompletelyMerged: withOpenPullRequest.length + withoutAnyPullRequest.length,
  withOpenPullRequest,
  withoutAnyPullRequest,
  mergedButTicketNotDone,
  // If not empty, tickets listed without a pull request may have one in these repositories.
  repositoriesThatCouldNotBeRead: repoResults
    .filter((r) => r.error !== undefined)
    .map((r) => ({ repository: r.repository, error: r.error })),
  issuesNotReturned,
};
