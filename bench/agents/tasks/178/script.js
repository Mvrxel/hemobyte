// Tuesday, 17 February 2026, 2 pm in Ottawa (EST, UTC-5)
const MOMENT = Date.parse("2026-02-17T19:00:00Z");

const deployments = [];
let page = 1;
while (page) {
  const result = await tools.listDeployments({ service: "efile-intake", environment: "production", page });
  deployments.push(...result.deployments);
  page = result.nextPage;
}

const time = (s) => Date.parse(s);
const wentLive = deployments.filter((d) => d.status !== "failed");

// The deployment that was live at time t: the latest one that had gone live and was not rolled back by then
const liveAt = (t) =>
  wentLive
    .filter((d) => time(d.finishedAt) <= t && !(d.status === "rolled_back" && time(d.rolledBackAt) <= t))
    .reduce((latest, d) => (latest === null || time(d.finishedAt) > time(latest.finishedAt) ? d : latest), null);

const ottawa = (t) =>
  `${new Date(t - 5 * 3600000).toISOString().slice(0, 16).replace("T", " ")} EST`;
const both = (t) => ({ utc: new Date(t).toISOString(), ottawa: ottawa(t) });

const live = liveAt(MOMENT);
if (live === null) {
  return {
    problem: "No production deployment of efile-intake was found that was live at that moment",
    moment: both(MOMENT),
    deploymentsFound: deployments.length,
    oldest: deployments[deployments.length - 1] ?? null,
  };
}

// Go back through the changes to find when this version began to run without a break.
// After a rollback of a later version, that is the time of the rollback.
const changes = wentLive
  .flatMap((d) => (d.status === "rolled_back" ? [time(d.finishedAt), time(d.rolledBackAt)] : [time(d.finishedAt)]))
  .sort((a, b) => b - a);
let since = time(live.finishedAt);
for (const t of changes.filter((c) => c <= MOMENT)) {
  if (liveAt(t)?.version !== live.version) break;
  since = t;
}

const nextChange = changes.filter((c) => c > MOMENT).pop();
const DAY = 24 * 3600000;

return {
  moment: both(MOMENT),
  version: live.version,
  runningWithoutBreakSince: both(since),
  deployment: {
    id: live.id,
    wentLiveAt: both(time(live.finishedAt)),
    deployedBy: live.deployedBy,
    approvedBy: live.approvedBy,
    changeNumber: live.changeNumber,
    status: live.status,
    rolledBackAt: live.rolledBackAt,
  },
  // Later versions that had been live and were taken out again before that moment
  rolledBackBeforeThatMoment: wentLive
    .filter(
      (d) =>
        d.status === "rolled_back" &&
        time(d.finishedAt) > time(live.finishedAt) &&
        time(d.rolledBackAt) <= MOMENT,
    )
    .map((d) => ({
      version: d.version,
      liveFrom: both(time(d.finishedAt)),
      liveUntil: both(time(d.rolledBackAt)),
      approvedBy: d.approvedBy,
    })),
  nextChangeAfterThatMoment:
    nextChange === undefined ? null : { at: both(nextChange), version: liveAt(nextChange)?.version ?? null },
  allDeploymentsWithinADay: deployments.filter((d) =>
    [d.startedAt, d.finishedAt, d.rolledBackAt].some((s) => s !== null && Math.abs(time(s) - MOMENT) <= DAY),
  ),
};
