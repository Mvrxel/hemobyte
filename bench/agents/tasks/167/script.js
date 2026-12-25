// 26 November 2026 is in the fourth quarter.
const YEAR = 2026;
const QUARTER = 4;

const { budgets } = await tools.listBudgets({ year: YEAR });
const thisQuarter = budgets.filter((b) => b.year === YEAR && b.quarter === QUARTER);

const exact = thisQuarter.filter((b) => b.name.trim().toLowerCase() === "goodwill");
const goodwill = exact.length > 0 ? exact : thisQuarter.filter((b) => /good[\s-]?will/i.test(b.name));

if (goodwill.length === 0) {
  return {
    problem: "There is no goodwill budget for Q4 2026",
    budgetsThisQuarter: thisQuarter.map((b) => b.name),
    goodwillBudgetsInOtherQuarters: budgets.filter((b) => /good[\s-]?will/i.test(b.name)),
  };
}

const results = await Promise.all(
  goodwill.map(async (budget) => {
    const { payments } = await tools.listGoodwillPayments({ budgetId: budget.id });

    // Add up in cents to avoid rounding errors.
    const summary = (status) => {
      const matching = payments.filter((p) => p.status === status);
      return {
        count: matching.length,
        cents: matching.reduce((sum, p) => sum + Math.round(p.amount * 100), 0),
      };
    };
    const paid = summary("paid");
    const approved = summary("approved");
    const pending = summary("pending");
    const leftCents = Math.round(budget.amount * 100) - paid.cents - approved.cents;

    return {
      budget: budget.name,
      quarter: `Q${budget.quarter} ${budget.year}`,
      owner: budget.owner,
      budgetEuros: budget.amount,
      paid: { count: paid.count, euros: paid.cents / 100 },
      approvedNotYetPaid: { count: approved.count, euros: approved.cents / 100 },
      leftEuros: leftCents / 100,
      waitingForDecision: { count: pending.count, euros: pending.cents / 100 },
      leftIfAllPendingWereApprovedEuros: (leftCents - pending.cents) / 100,
    };
  }),
);

return results.length === 1 ? results[0] : { note: "Several goodwill budgets exist for this quarter", results };
