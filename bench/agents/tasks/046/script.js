const LAST_NIGHT = "2026-06-10";
const NIGHT_BEFORE = "2026-06-09";

const { runs } = await tools.listTestRuns({ project: "licence-renewal", kind: "nightly" });
const nightly = runs
  .map((run) => ({ ...run, night: new Date(run.startedAt).toISOString().slice(0, 10) }))
  .sort((a, b) => new Date(b.startedAt) - new Date(a.startedAt));
const describe = (run) => ({ id: run.id, branch: run.branch, startedAt: run.startedAt, totals: run.totals });

const branches = [...new Set(nightly.filter((run) => run.night === LAST_NIGHT).map((run) => run.branch))];
if (branches.length === 0) {
  return {
    problem: "There is no finished nightly run from last night (10 June).",
    latestNightlyRuns: nightly.slice(0, 3).map(describe),
  };
}

const comparisons = await Promise.all(
  branches.map(async (branch) => {
    const ofBranch = nightly.filter((run) => run.branch === branch);
    const last = ofBranch.find((run) => run.night === LAST_NIGHT);
    // If the run of the night before is missing, the latest one before it is used and that is reported.
    const before = ofBranch.find((run) => run.night <= NIGHT_BEFORE);

    const [failed, passedBefore] = await Promise.all([
      tools.getTestResults({ runId: last.id, status: "failed" }),
      before ? tools.getTestResults({ runId: before.id, status: "passed" }) : null,
    ]);
    if (!passedBefore) {
      return {
        branch,
        problem: "There is no earlier nightly run to compare with.",
        failedLastNight: failed.results.map((t) => ({ name: t.name, suite: t.suite })),
      };
    }

    const passedIds = new Set(passedBefore.results.map((t) => t.testId));
    const newlyFailed = failed.results.filter((t) => passedIds.has(t.testId));
    return {
      branch,
      lastNight: describe(last),
      comparedWith: describe(before),
      ...(before.night === NIGHT_BEFORE
        ? {}
        : { warning: `No finished nightly run from 9 June, compared with the one from ${before.night}.` }),
      newlyFailedCount: newlyFailed.length,
      newlyFailed: newlyFailed.map((t) => ({ name: t.name, suite: t.suite })),
      otherFailuresLastNight: failed.results.length - newlyFailed.length,
    };
  })
);

return comparisons.length === 1 ? comparisons[0] : comparisons;
