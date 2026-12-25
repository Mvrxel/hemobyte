const month = "2026-02";

const rows = [];
let page = 1;
while (page !== null) {
  const report = await tools.getKeywordReport({ month, page });
  rows.push(...report.rows);
  page = report.nextPage;
}

const wasted = rows
  .filter((row) => row.cost > 100 && row.conversions === 0)
  .sort((a, b) => b.cost - a.cost);

const toDollars = (amount) => Math.round(amount * 100) / 100;

return {
  month,
  keywordsChecked: rows.length,
  totalSpent: toDollars(wasted.reduce((sum, row) => sum + row.cost, 0)),
  keywords: wasted.map((row) => ({
    keyword: row.keyword,
    matchType: row.matchType,
    campaign: row.campaignName,
    spent: toDollars(row.cost),
    clicks: row.clicks,
    statusNow: row.status,
  })),
};
