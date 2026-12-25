const { month, rows } = await tools.getEntryPageReport({ month: "2026-02", pageGroup: "campaign" });

const pages = rows
  .filter((r) => r.sessions >= 500 && r.bounceRate > 0.7)
  .sort((a, b) => b.bounceRate - a.bounceRate || b.sessions - a.sessions)
  .map((r) => ({
    path: r.path,
    title: r.title,
    bounceRatePercent: Math.round(r.bounceRate * 1000) / 10,
    sessions: r.sessions,
  }));

return {
  month,
  campaignPages: rows.length,
  campaignPagesWith500SessionsOrMore: rows.filter((r) => r.sessions >= 500).length,
  pagesOver70Percent: pages,
};
