const [order, costCentres] = await Promise.all([
  tools.getOrder({ orderNumber: "B2B-4471902" }),
  tools.listCostCentres({}),
]);

const toCents = (euros) => Math.round(euros * 100);
// Buyers type the number themselves, so ignore spaces, dots and dashes.
const normalise = (number) => String(number ?? "").replace(/[^0-9a-z]/gi, "").toLowerCase();

const orderDay = order.orderedAt.slice(0, 10);
const wasValid = (centre) => centre.validUntil === null || centre.validUntil.slice(0, 10) >= orderDay;

const centreByNumber = new Map();
for (const centre of costCentres) {
  const key = normalise(centre.number);
  const known = centreByNumber.get(key);
  if (!known || (!wasValid(known) && wasValid(centre))) centreByNumber.set(key, centre);
}

const shares = new Map();
const unknownCostCentres = [];
const expiredCostCentres = [];
for (const line of order.lines) {
  const centre = centreByNumber.get(normalise(line.costCentre));
  if (!centre) {
    unknownCostCentres.push({
      position: line.position,
      name: line.name,
      costCentre: line.costCentre,
      lineTotal: line.lineTotal,
      orderedBy: order.orderedBy,
    });
  } else if (!wasValid(centre)) {
    expiredCostCentres.push({
      position: line.position,
      costCentre: centre.number,
      institute: centre.institute,
      validUntil: centre.validUntil,
    });
  }

  const institute = centre ? centre.institute.trim() : `Unknown (cost centre "${line.costCentre}")`;
  if (!shares.has(institute)) shares.set(institute, { institute, itemsCents: 0, costCentres: new Set() });
  const share = shares.get(institute);
  share.itemsCents += toCents(line.lineTotal);
  share.costCentres.add(centre ? centre.number : line.costCentre);
}

const split = [...shares.values()].sort((a, b) => b.itemsCents - a.itemsCents);
const itemsCents = split.reduce((sum, share) => sum + share.itemsCents, 0);
const invoiceCents = toCents(order.totals.invoiceTotal);
if (itemsCents <= 0) return { problem: "The order has no items to split by.", order };

// Discount, delivery and VAT all follow the items, so each institute owes that same part of the invoice total.
for (const share of split) share.owedCents = Math.round((invoiceCents * share.itemsCents) / itemsCents);
const differenceCents = invoiceCents - split.reduce((sum, share) => sum + share.owedCents, 0);
split[0].owedCents += differenceCents;

return {
  orderNumber: order.orderNumber,
  invoiceNumber: order.invoiceNumber,
  status: order.status,
  totals: order.totals,
  split: split.map((share) => ({
    institute: share.institute,
    costCentres: [...share.costCentres],
    items: share.itemsCents / 100,
    sharePercent: Math.round((share.itemsCents / itemsCents) * 10000) / 100,
    owes: share.owedCents / 100,
  })),
  sumOwed: split.reduce((sum, share) => sum + share.owedCents, 0) / 100,
  roundingDifference: { amount: differenceCents / 100, addedTo: split[0].institute },
  unknownCostCentres,
  expiredCostCentres,
  ...(itemsCents !== toCents(order.totals.items)
    ? { warning: `The lines add up to ${itemsCents / 100}, but the order says ${order.totals.items}.` }
    : {}),
};
