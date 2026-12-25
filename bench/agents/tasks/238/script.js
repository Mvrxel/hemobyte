const BATCH_DATE = "2026-09-02"; // the evening on which last night's batch started

const runsById = new Map();
let page = 1;
while (page !== null) {
  const result = await tools.listJobRuns({ batchDate: BATCH_DATE, page });
  for (const run of result.runs) runsById.set(run.runId, run);
  page = result.nextPage;
}

const runsByJob = new Map();
for (const run of runsById.values()) {
  if (!runsByJob.has(run.jobId)) runsByJob.set(run.jobId, []);
  runsByJob.get(run.jobId).push(run);
}

const runTime = (run) => Date.parse(run.startedAt ?? run.scheduledAt);
const open = [];
for (const [jobId, runs] of runsByJob) {
  runs.sort((a, b) => runTime(b) - runTime(a) || b.attempt - a.attempt);
  const last = runs[0];
  if (last.status === "succeeded") continue;
  open.push({ jobId, last, timesTried: runs.filter((run) => run.status !== "skipped").length });
}

const jobs = new Map();
const lookupErrors = new Map();
await Promise.all(
  open.map(async ({ jobId }) => {
    try {
      jobs.set(jobId, await tools.getJob({ jobId }));
    } catch (error) {
      lookupErrors.set(jobId, String(error?.message ?? error));
    }
  }),
);

const openNames = new Map(open.map(({ jobId, last }) => [jobId, last.jobName]));
const openWaitsFor = (jobId) => (jobs.get(jobId)?.waitsFor ?? []).filter((id) => openNames.has(id));

// How many open jobs in a row have to finish before this one can start.
function depth(jobId, path = new Set()) {
  if (path.has(jobId)) return 0;
  const nextPath = new Set(path).add(jobId);
  return Math.max(0, ...openWaitsFor(jobId).map((id) => 1 + depth(id, nextPath)));
}

function dueMinutes(jobId) {
  const dueBy = jobs.get(jobId)?.dueBy;
  if (!dueBy) return Infinity;
  const [hours, minutes] = dueBy.split(":").map(Number);
  return hours * 60 + minutes;
}

const compare = (a, b) => (a === b ? 0 : a < b ? -1 : 1);
open.sort(
  (a, b) =>
    compare(dueMinutes(a.jobId), dueMinutes(b.jobId)) ||
    compare(depth(a.jobId), depth(b.jobId)) ||
    compare(a.last.jobName, b.last.jobName),
);

return {
  batchDate: BATCH_DATE,
  jobsInBatch: runsByJob.size,
  notThroughCount: open.length,
  // Earliest deadline first.
  notThrough: open.map(({ jobId, last, timesTried }) => {
    const job = jobs.get(jobId);
    return {
      job: last.jobName,
      status: last.status === "skipped" ? "skipped, never started" : "failed",
      timesTried,
      lastMessage: last.message,
      dueByLocalTime: job?.dueBy ?? null,
      call: job ? { name: job.contactName, phone: job.contactPhone, team: job.team } : null,
      waitsForOpenJobs: openWaitsFor(jobId).map((id) => openNames.get(id)),
      ...(lookupErrors.has(jobId) ? { contactLookupError: lookupErrors.get(jobId) } : {}),
    };
  }),
};
