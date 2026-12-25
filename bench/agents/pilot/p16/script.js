const runs = [];
let page = 1;
while (page !== null) {
  // `to` is not included, so this covers all of 14 June.
  const result = await tools.listJobRuns({ branch: "main", from: "2026-06-01", to: "2026-06-15", page });
  runs.push(...result.runs);
  page = result.nextPage;
}

// Only finished runs have a result. Cancelled runs don't count, and neither do runs that are still going.
const jobs = new Map();
for (const run of runs) {
  if (run.status !== "success" && run.status !== "failed") continue;
  if (!jobs.has(run.job)) jobs.set(run.job, { job: run.job, runs: 0, failures: 0 });
  const entry = jobs.get(run.job);
  entry.runs += 1;
  if (run.status === "failed") entry.failures += 1;
}

const table = [...jobs.values()]
  .sort(
    (a, b) =>
      b.failures / b.runs - a.failures / a.runs || b.failures - a.failures || a.job.localeCompare(b.job)
  )
  .map((entry) => ({ ...entry, failureRate: `${((100 * entry.failures) / entry.runs).toFixed(1)}%` }));

return {
  branch: "main",
  period: "1 to 14 June 2026 (UTC)",
  jobs: table,
  notCounted: {
    cancelled: runs.filter((run) => run.status === "cancelled").length,
    stillRunning: runs.filter((run) => run.status === "running").length,
  },
};
