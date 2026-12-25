const summaries = await tools.listGroupOrders({});
const arrived = summaries.filter((o) => o.status === "arrived");
const oliveOil = arrived.filter((o) => /oliv/i.test(`${o.title} ${o.supplier}`));
const chosen = oliveOil[0] ?? (arrived.length === 1 ? arrived[0] : undefined);
if (!chosen) {
  return { problem: "No olive oil order is marked as arrived and not settled.", groupOrders: summaries };
}

const [order, products, payments] = await Promise.all([
  tools.getGroupOrder({ groupOrderId: chosen.id }),
  tools.listProducts({ supplier: chosen.supplier }),
  tools.listPayments({ groupOrderId: chosen.id }),
]);

const productById = new Map(products.map((p) => [p.id, p]));
const unusable = order.lines.filter((l) => l.received === null || !productById.has(l.productId));
if (unusable.length > 0) {
  return { problem: "Some lines have no received quantity or no known product.", order: chosen, lines: unusable };
}

const toCents = (euros) => Math.round(euros * 100);
const sum = (numbers) => numbers.reduce((a, b) => a + b, 0);

// The freight and the depot bill; if the labels are worded differently, all bills of the order
const freight = order.bills.filter((b) => /freight/i.test(b.label));
const depot = order.bills.filter((b) => /depot/i.test(b.label));
const billsToSplit =
  freight.length > 0 && depot.length > 0
    ? order.bills.filter((b) => freight.includes(b) || depot.includes(b))
    : order.bills;
const billsCents = sum(billsToSplit.map((b) => toCents(b.amount)));

const rows = order.members.map((member) => {
  const lines = order.lines.filter((l) => l.memberId === member.id);
  return {
    id: member.id,
    name: member.name,
    received: lines.map((l) => ({ product: productById.get(l.productId).name, ordered: l.ordered, received: l.received })),
    weightKg: sum(lines.map((l) => l.received * productById.get(l.productId).weightKg)),
    goodsCents: sum(lines.map((l) => l.received * toCents(productById.get(l.productId).price))),
    paidCents: sum(payments.filter((p) => p.memberId === member.id).map((p) => toCents(p.amount))),
  };
});

const totalWeight = sum(rows.map((r) => r.weightKg));
if (totalWeight === 0) {
  return { problem: "Nothing is recorded as received, so the bills cannot be split by weight.", order: chosen };
}

const organiser = rows.find((r) => r.id === order.organiserId);
const others = rows.filter((r) => r.id !== order.organiserId);
for (const r of others) r.shareCents = Math.round((billsCents * r.weightKg) / totalWeight);
// The organiser takes the cents that are left over from rounding
const organiserShareCents = billsCents - sum(others.map((r) => r.shareCents));

const kg = (weight) => Math.round(weight * 1000) / 1000;

return {
  order: { title: order.title, supplier: order.supplier, arrivedOn: order.arrivedOn },
  otherArrivedOliveOilOrders: oliveOil.filter((o) => o.id !== chosen.id),
  billsSplit: billsToSplit,
  billsNotSplit: order.bills.filter((b) => !billsToSplit.includes(b)),
  billsTotal: billsCents / 100,
  totalWeightKg: kg(totalWeight),
  members: others.map((r) => {
    const balanceCents = r.goodsCents + r.shareCents - r.paidCents;
    return {
      name: r.name,
      received: r.received,
      weightKg: kg(r.weightKg),
      goods: r.goodsCents / 100,
      shareOfBills: r.shareCents / 100,
      alreadyPaid: r.paidCents / 100,
      stillOwes: Math.max(0, balanceCents) / 100,
      getsBack: Math.max(0, -balanceCents) / 100,
    };
  }),
  organiser: organiser && {
    name: organiser.name,
    received: organiser.received,
    weightKg: kg(organiser.weightKg),
    goods: organiser.goodsCents / 100,
    shareOfBills: organiserShareCents / 100,
    ownCost: (organiser.goodsCents + organiserShareCents) / 100,
  },
  paymentNotes: payments
    .filter((p) => p.note)
    .map((p) => ({
      member: order.members.find((m) => m.id === p.memberId)?.name ?? p.memberId,
      amount: p.amount,
      receivedOn: p.receivedOn,
      note: p.note,
    })),
};
