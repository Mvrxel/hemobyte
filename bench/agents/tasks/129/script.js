const [account, { plans }, { months }] = await Promise.all([
  tools.getAccount({}),
  tools.listPlans({}),
  tools.getUsage({ from: "2025-03", to: "2026-02" }),
]);

if (months.length !== 12) {
  return { problem: "The usage does not cover exactly twelve months, so nothing was calculated.", months };
}

const largestList = Math.max(...months.map((month) => month.maxContacts));
const euros = (cents) => (cents / 100).toFixed(2);

const costs = plans.map((plan) => {
  let extraThousands = 0;
  for (const month of months) {
    extraThousands += Math.ceil(Math.max(0, month.emailsSent - plan.includedEmails) / 1000);
  }
  const net = plan.monthlyFee * months.length + extraThousands * plan.pricePerExtraThousand;
  return {
    plan,
    extraThousands,
    grossCents: Math.round(Number((net * (1 + account.vatRate) * 100).toFixed(4))),
    hasRoom: plan.maxContacts === null || plan.maxContacts >= largestList,
  };
});
costs.sort((a, b) => a.grossCents - b.grossCents);

const show = (cost) => ({
  name: cost.plan.name,
  totalWithVatEuros: euros(cost.grossCents),
  hasRoomForWholeList: cost.hasRoom,
  maxContacts: cost.plan.maxContacts,
  monthlyFeeWithoutVat: cost.plan.monthlyFee,
  includedEmailsPerMonth: cost.plan.includedEmails,
  extraThousandsCharged: cost.extraThousands,
  users: cost.plan.users,
  supportLevel: cost.plan.supportLevel,
});

const suitable = costs.filter((cost) => cost.hasRoom);
const cheapest = suitable[0] ?? null;
const current = costs.find((cost) => cost.plan.id === account.planId) ?? null;

return {
  period: "March 2025 to February 2026",
  vatRate: account.vatRate,
  largestList,
  emailsSentInTotal: months.reduce((sum, month) => sum + month.emailsSent, 0),
  emailsPerMonth: months.map((month) => ({ month: month.month, emailsSent: month.emailsSent })),
  cheapestPlan: cheapest ? show(cheapest) : null,
  equallyCheapPlans: suitable.slice(1).filter((cost) => cost.grossCents === cheapest.grossCents).map(show),
  currentPlan: current
    ? { ...show(current), onThisPlanSince: account.planSince }
    : { planId: account.planId, onThisPlanSince: account.planSince, note: "This plan can no longer be booked and its prices are not in the list, so its cost is unknown." },
  currentPlanIsCheapest: Boolean(cheapest && current && cheapest.grossCents === current.grossCents && current.hasRoom),
  savingWithVatEuros: cheapest && current ? euros(current.grossCents - cheapest.grossCents) : null,
  allPlans: costs.map(show),
};
