const REGIONS = ["Northeast", "Southeast", "Midwest", "Southwest", "West"];

const fetchAll = async (filter) => {
  const all = [];
  let page = 1;
  while (page !== null) {
    const result = await tools.listOpportunities({ ...filter, page });
    all.push(...result.opportunities);
    page = result.nextPage;
  }
  return all;
};

const thisYear = { closeDateFrom: "2026-01-01", closeDateTo: "2026-03-31" };
const lastYear = { closeDateFrom: "2025-01-01", closeDateTo: "2025-03-31" };

const [won, lost, wonLastYear] = await Promise.all([
  fetchAll({ ...thisYear, stage: "won" }),
  fetchAll({ ...thisYear, stage: "lost" }),
  fetchAll({ ...lastYear, stage: "won" }),
]);

const sumAmounts = (deals) => deals.reduce((sum, deal) => sum + (deal.amount ?? 0), 0);

const summarize = (label, belongs) => {
  const dealsWon = won.filter(belongs).length;
  const dealsLost = lost.filter(belongs).length;
  const closed = dealsWon + dealsLost;
  const valueWon = sumAmounts(won.filter(belongs));
  const valueWonLastYear = sumAmounts(wonLastYear.filter(belongs));
  return {
    region: label,
    dealsWon,
    dealsLost,
    // null: no deals were closed in the quarter
    winRatePercent: closed > 0 ? Math.round((dealsWon / closed) * 100) : null,
    valueWon,
    valueWonLastYear,
    // null: nothing was won in the first quarter of last year, so there is no percentage
    changePercent:
      valueWonLastYear > 0 ? Math.round(((valueWon - valueWonLastYear) / valueWonLastYear) * 100) : null,
  };
};

return {
  period: "2026-01-01 to 2026-03-31, compared with 2025-01-01 to 2025-03-31",
  regions: REGIONS.map((region) => summarize(region, (deal) => deal.region === region)).sort(
    (a, b) => b.valueWon - a.valueWon
  ),
  total: summarize("All regions", () => true),
};
