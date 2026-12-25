const FROM = "2025-12-01";
const TO = "2026-02-28";
const round2 = (n) => Math.round(n * 100) / 100;

const { campaigns } = await tools.listAdCampaigns({});
const masterCampaigns = campaigns.filter((c) => c.degreeLevel === "master");
const codesOfOtherLevels = new Set(campaigns.filter((c) => c.degreeLevel !== "master").map((c) => c.utmCampaign));

const totals = await Promise.all(
  masterCampaigns.map((c) => tools.getCampaignTotals({ campaignId: c.id, from: FROM, to: TO })),
);

const applications = [];
let page = 1;
let pageCount = 1;
do {
  const result = await tools.listApplications({ submittedFrom: FROM, submittedTo: TO, page });
  applications.push(...result.applications);
  pageCount = result.pageCount;
  page += 1;
} while (page <= pageCount);

// One row per campaign code: campaigns that share a code cannot be told apart in the applications
const rows = new Map();
masterCampaigns.forEach((c, i) => {
  if (!rows.has(c.utmCampaign)) {
    rows.set(c.utmCampaign, { names: [], platforms: [], spend: 0, applications: 0, forOtherDegreeLevels: 0 });
  }
  const row = rows.get(c.utmCampaign);
  row.names.push(c.name);
  if (!row.platforms.includes(c.platform)) row.platforms.push(c.platform);
  row.spend += totals[i].spend;
});

// Every status counts, also withdrawn
for (const a of applications) {
  const row = a.utmCampaign === null ? undefined : rows.get(a.utmCampaign);
  if (!row) continue;
  if (a.degreeLevel !== "master") {
    // If a campaign for another level uses the same code, the application came from that one
    if (codesOfOtherLevels.has(a.utmCampaign)) continue;
    row.forOtherDegreeLevels += 1;
  }
  row.applications += 1;
}

const all = [...rows.values()].map((r) => ({
  ...r,
  cost: r.applications > 0 ? r.spend / r.applications : null,
}));
const active = all.filter((r) => r.spend > 0 || r.applications > 0);
active.sort((a, b) => {
  if (a.cost === null && b.cost === null) return b.spend - a.spend;
  if (a.cost === null) return 1;
  if (b.cost === null) return -1;
  return a.cost - b.cost;
});

return {
  period: { from: FROM, to: TO },
  table: active.map((r) => ({
    campaign: r.names.join(" + "),
    platform: r.platforms.join(", "),
    spendEuros: round2(r.spend),
    applications: r.applications,
    costPerApplicationEuros: r.cost === null ? null : round2(r.cost),
    ofWhichApplicationsForOtherDegreeLevels: r.forOtherDegreeLevels,
  })),
  campaignsWithoutSpendOrApplicationsInThePeriod: all
    .filter((r) => r.spend === 0 && r.applications === 0)
    .flatMap((r) => r.names),
};
