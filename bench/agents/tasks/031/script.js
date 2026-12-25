const MONTH = "2026-02";
const round = (n) => Math.round(n * 100) / 100;

const [plan, { repos }] = await Promise.all([tools.getPlan({}), tools.listRepos({})]);

// Runs come newest first, so we can stop as soon as a page reaches back into January.
async function runsOfMonth(repo) {
  const runs = new Map();
  let page = 1;
  while (page !== null) {
    const result = await tools.listBuildRuns({ repo, page });
    for (const run of result.runs) {
      if (run.startedAt.slice(0, 7) === MONTH) runs.set(run.id, run);
    }
    const oldest = result.runs[result.runs.length - 1];
    if (!oldest || oldest.startedAt.slice(0, 7) < MONTH) break;
    page = result.nextPage;
  }
  return [...runs.values()];
}

// Archived repos are included: they may have been archived after they ran builds in February.
const usage = await Promise.all(
  repos.map(async (repo) => {
    const runs = await runsOfMonth(repo.name);
    const finished = runs.filter((run) => run.durationSeconds !== null);
    const billedMinutes = finished.reduce(
      (sum, run) => sum + Math.ceil(run.durationSeconds / 60) * plan.minuteFactor[run.runner],
      0
    );
    return {
      repo: repo.name,
      archived: repo.archived,
      billedMinutes: round(billedMinutes),
      finishedRuns: finished.length,
      stillRunning: runs.length - finished.length,
    };
  })
);

const totalBilledMinutes = round(usage.reduce((sum, row) => sum + row.billedMinutes, 0));
const extraMinutes = round(Math.max(0, totalBilledMinutes - plan.includedMinutes));

return {
  month: MONTH,
  repos: usage
    .filter((row) => row.finishedRuns > 0)
    .sort((a, b) => b.billedMinutes - a.billedMinutes || a.repo.localeCompare(b.repo))
    .map(({ repo, archived, billedMinutes, finishedRuns }) => ({ repo, archived, billedMinutes, finishedRuns })),
  reposWithoutFinishedRuns: usage.filter((row) => row.finishedRuns === 0).map((row) => row.repo),
  totalBilledMinutes,
  plan: plan.name,
  includedMinutes: plan.includedMinutes,
  includedMinutesLeft: round(Math.max(0, plan.includedMinutes - totalBilledMinutes)),
  extraMinutes,
  extraCostUsd: round(extraMinutes * plan.pricePerExtraMinuteUsd),
  // Started in February but not finished yet, so not in the numbers above.
  februaryRunsStillGoing: usage
    .filter((row) => row.stillRunning > 0)
    .map((row) => ({ repo: row.repo, runs: row.stillRunning })),
};
