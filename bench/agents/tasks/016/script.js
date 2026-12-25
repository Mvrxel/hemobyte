const { builds } = await tools.listBuilds({ repository: "claims-portal", branch: "main", limit: 100 });

const newestFirst = [...builds].sort((a, b) => b.number - a.number);
const brief = (build) => ({
  number: build.number,
  status: build.status,
  failedStage: build.failedStage,
  startedAtUtc: build.startedAt,
  finishedAtUtc: build.finishedAt,
  sha: build.commit.sha,
  message: build.commit.message,
  author: `${build.commit.authorName} <${build.commit.authorEmail}>`,
});

// Cancelled and running builds say nothing about whether the branch is red.
const results = newestFirst.filter((build) => build.status === "passed" || build.status === "failed");
const newestFailure = results.findIndex((build) => build.status === "failed");
if (newestFailure === -1) {
  return { problem: "No failed build among the latest builds of main.", latestBuilds: newestFirst.slice(0, 10).map(brief) };
}

// Go back from the newest failure to the last build that passed.
const fromFailure = results.slice(newestFailure);
const passIndex = fromFailure.findIndex((build) => build.status === "passed");
const redBuilds = passIndex === -1 ? fromFailure : fromFailure.slice(0, passIndex);
const lastPassed = passIndex === -1 ? null : fromFailure[passIndex];
const firstFailed = redBuilds[redBuilds.length - 1];

return {
  redNow: newestFailure === 0,
  firstFailed: brief(firstFailed),
  // null: the branch was already red in the oldest build that could be read.
  lastPassed: lastPassed ? brief(lastPassed) : null,
  // Commits between the last pass and the first failure that never got a result. Each of them could also be the cause.
  untestedCommitsBefore: newestFirst
    .filter((build) => build.number < firstFailed.number && lastPassed && build.number > lastPassed.number)
    .map(brief),
  laterFailures: redBuilds.slice(0, -1).map(brief),
  passedSince: results.slice(0, newestFailure).map(brief),
  runningNow: newestFirst.filter((build) => build.status === "running").map(brief),
  buildsRead: builds.length,
};
