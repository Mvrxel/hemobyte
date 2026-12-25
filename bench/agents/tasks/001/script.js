const { deployments } = await tools.listDeployments({ project: "family-calendar", limit: 100 });

const startOfToday = Date.parse("2026-02-15T00:00:00Z");
const isToday = (d) => Date.parse(d.createdAt) >= startOfToday;
const brief = (d) => ({
  version: d.version,
  createdAtUtc: d.createdAt,
  target: d.target,
  status: d.status,
  branch: d.branch,
  commitId: d.commitId,
  commitMessage: d.commitMessage,
  url: d.url,
});

const newestFirst = [...deployments].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));

// Only production deployments that finished were ever the public site.
const wentLive = (d) => d.target === "production" && d.status === "ready";
const live = newestFirst.filter(wentLive);
const before = live.find((d) => !isToday(d));

return {
  liveNow: live.length ? brief(live[0]) : null,
  // More than one entry means the site was updated several times today.
  wentLiveToday: live.filter(isToday).map(brief),
  liveBeforeToday: before ? brief(before) : null,
  otherDeploymentsToday: newestFirst.filter((d) => isToday(d) && !wentLive(d)).map(brief),
  deploymentsRead: deployments.length,
};
