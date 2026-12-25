const team = "Nordics & UK";

const [{ targets }, { orders }, { rates }] = await Promise.all([
  tools.getSalesTargets({ year: 2026 }),
  tools.listOrders({ team, confirmedFrom: "2026-07-01" }),
  tools.getPlanningRates({ year: 2026 }),
]);

const target = targets.find((t) => t.team === team && t.quarter === 3);
if (!target) throw new Error(`There is no Q3 2026 target for ${team}.`);

const eurPerUnit = new Map([["EUR", 1], ...rates.map((r) => [r.currency, r.eurPerUnit])]);

const counted = orders.filter(
  (o) => o.status !== "cancelled" && o.confirmedOn !== null && o.confirmedOn >= "2026-07-01" && o.confirmedOn <= "2026-09-30"
);

let intakeEur = 0;
for (const order of counted) {
  const rate = eurPerUnit.get(order.currency);
  if (rate === undefined) throw new Error(`There is no 2026 planning rate for ${order.currency} (order ${order.id}).`);
  intakeEur += order.goodsAmount * rate;
}

const difference = Math.round(target.targetEur - intakeEur);

return {
  stillShortEur: Math.max(0, difference),
  aboveTargetEur: Math.max(0, -difference),
  targetEur: target.targetEur,
  confirmedIntakeEur: Math.round(intakeEur),
  ordersCounted: counted.length,
};
