const ACCOUNT = "6240";
const QUARTERS = [
  { quarter: "Q1 (July to September)", periods: [1, 2, 3] },
  { quarter: "Q2 (October to December)", periods: [4, 5, 6] },
  { quarter: "Q3 (January to March)", periods: [7, 8, 9] },
];

const [thisYear, lastYear] = await Promise.all([
  tools.getAccountActivity({ accountNumber: ACCOUNT, fiscalYear: 2026 }),
  tools.getAccountActivity({ accountNumber: ACCOUNT, fiscalYear: 2025 }),
]);

// Summed in cents, so that no rounding errors add up
const spentCents = (activity, periods) =>
  activity
    .filter((entry) => periods.includes(entry.period))
    .reduce((sum, entry) => sum + Math.round(entry.debit * 100) - Math.round(entry.credit * 100), 0);

const quarters = QUARTERS.map(({ quarter, periods }) => {
  const current = spentCents(thisYear.activity, periods);
  const previous = spentCents(lastYear.activity, periods);
  return {
    quarter,
    fiscalYear2026: Math.round(current / 100),
    fiscalYear2025: Math.round(previous / 100),
    changePercent: previous === 0 ? null : (((current - previous) / Math.abs(previous)) * 100).toFixed(1),
  };
});

// Anything that would make the figures preliminary or incomplete
const reportedPeriods = QUARTERS.flatMap(({ periods }) => periods);
const periodsWithoutPostings = (activity) =>
  reportedPeriods.filter((period) => !activity.some((entry) => entry.period === period));
const openMonths = (activity) => [
  ...new Set(
    activity.filter((entry) => reportedPeriods.includes(entry.period) && !entry.closed).map((entry) => entry.month)
  ),
];

return {
  account: { number: thisYear.account.number, name: thisYear.account.name, type: thisYear.account.type },
  quarters,
  monthsStillOpen: [...openMonths(lastYear.activity), ...openMonths(thisYear.activity)],
  periodsWithoutPostings: {
    fiscalYear2026: periodsWithoutPostings(thisYear.activity),
    fiscalYear2025: periodsWithoutPostings(lastYear.activity),
  },
};
