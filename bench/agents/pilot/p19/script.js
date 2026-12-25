const { claims } = await tools.listExpenseClaims({ from: "2026-11-01", to: "2026-11-30" });
const counted = claims.filter((claim) => claim.status !== "rejected");

// Add up in cents, so that no rounding errors creep in.
const cents = (claim) => Math.round(claim.amount * 100);
const sumInEuros = (list) => list.reduce((sum, claim) => sum + cents(claim), 0) / 100;

const byCategory = new Map();
for (const claim of counted) {
  if (!byCategory.has(claim.category)) byCategory.set(claim.category, []);
  byCategory.get(claim.category).push(claim);
}

const categories = [...byCategory]
  .map(([category, list]) => ({ category, totalEur: sumInEuros(list), claims: list.length }))
  .sort((a, b) => b.totalEur - a.totalEur || a.category.localeCompare(b.category));

const waiting = counted.filter((claim) => claim.status === "submitted");

return {
  period: "receipts dated 1 to 30 November 2026",
  categories,
  total: { totalEur: sumInEuros(counted), claims: counted.length },
  includedButStillWaitingForApproval: { totalEur: sumInEuros(waiting), claims: waiting.length },
  rejectedAndLeftOut: claims.length - counted.length,
};
