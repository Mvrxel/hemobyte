const { month, pages } = await tools.getPageReport({ month: "2026-05", type: "landing" });

const highBounce = pages
  .filter((p) => p.sessions >= 500 && p.bounceRate > 0.7)
  .sort((a, b) => b.bounceRate - a.bounceRate || b.sessions - a.sessions)
  .map((p) => ({
    title: p.title,
    path: p.path,
    bounceRatePercent: Math.round(p.bounceRate * 1000) / 10,
    sessions: p.sessions,
    avgEngagementSeconds: p.avgEngagementSeconds,
    conversions: p.conversions,
  }));

return { month, landingPagesInReport: pages.length, highBounce };
