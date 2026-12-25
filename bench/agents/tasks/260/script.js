const BATCH = "L2604-B";

const inGroups = async (list, fn, size = 10) => {
  const out = [];
  for (let i = 0; i < list.length; i += size) {
    out.push(...(await Promise.all(list.slice(i, i + size).map(fn))));
  }
  return out;
};

// Find the 1-litre Lund carafe. Discontinued products count too, and there may be several colours.
const lund = await tools.searchProducts({ query: "Lund" });
const carafes = lund.filter((p) => /[ck]ar+af/i.test(p.name));
const oneLitre = /(?<!\d)(?<!\d[.,])(?:1(?:[.,]0+)?[\s-]*(?:l|ltr|lit(?:er|re)s?)|100\s*cl|1[.,]?000\s*ml)(?![a-zæøå])/i;
const sized = carafes.filter((p) => oneLitre.test(p.name));
const candidates = sized.length ? sized : carafes.length ? carafes : lund;
if (!candidates.length) return { error: "No product with 'Lund' in its name was found." };

const listAllShipments = async (sku) => {
  const first = await tools.listShipments({ sku });
  const pages = [];
  for (let i = 1; i < first.totalPages; i++) pages.push(first.page + i);
  const rest = await inGroups(pages, (page) => tools.listShipments({ sku, page }));
  return [first, ...rest].flatMap((r) => r.shipments);
};

// orderId -> sku -> quantities that went to the customer
const orders = new Map();
const batchesSeen = new Set();
const affectedSkus = new Set();
let undeliverable = 0;

for (const { sku } of candidates) {
  for (const shipment of await listAllShipments(sku)) {
    for (const item of shipment.items) {
      if (item.sku !== sku) continue;
      const batch = item.batch === null ? null : item.batch.trim().toUpperCase();
      batchesSeen.add(batch);
      const recalled = batch === BATCH;
      if (shipment.status === "undeliverable") {
        if (recalled) undeliverable += item.quantity;
        continue;
      }
      if (!orders.has(shipment.orderId)) orders.set(shipment.orderId, new Map());
      const bySku = orders.get(shipment.orderId);
      if (!bySku.has(sku)) bySku.set(sku, { recalled: 0, all: 0, inTransit: 0 });
      const q = bySku.get(sku);
      q.all += item.quantity;
      if (recalled) {
        affectedSkus.add(sku);
        q.recalled += item.quantity;
        if (shipment.status === "in_transit") q.inTransit += item.quantity;
      }
    }
  }
}

const received = new Map();
const announced = new Map();
for (const sku of affectedSkus) {
  for (const r of await tools.listReturns({ sku })) {
    const target = r.status === "received" ? received : announced;
    const key = `${r.orderId}|${sku}`;
    target.set(key, (target.get(key) || 0) + r.quantity);
  }
}

const open = [];
let ordersWithNoneLeft = 0;
for (const [orderId, bySku] of orders) {
  let atLeast = 0;
  let atMost = 0;
  let bought = 0;
  let inTransit = 0;
  let returnAnnounced = 0;
  for (const [sku, q] of bySku) {
    if (!q.recalled) continue;
    const back = received.get(`${orderId}|${sku}`) || 0;
    bought += q.recalled;
    inTransit += q.inTransit;
    returnAnnounced += announced.get(`${orderId}|${sku}`) || 0;
    // Returns don't say which batch came back. That only matters if the order also had carafes from another batch.
    atLeast += Math.max(0, q.recalled - back);
    atMost += Math.min(q.recalled, Math.max(0, q.all - back));
  }
  if (!bought) continue;
  if (atMost === 0) {
    ordersWithNoneLeft++;
    continue;
  }
  open.push({ orderId, bought, atLeast, atMost, inTransit, returnAnnounced });
}

const orderDetails = await inGroups(open, async (o) => {
  try {
    return await tools.getOrder({ orderId: o.orderId });
  } catch (e) {
    return { failed: String(e && e.message) };
  }
});

const customerIds = [...new Set(orderDetails.map((d) => d.customerId).filter(Boolean))];
const customers = new Map(
  await inGroups(customerIds, async (customerId) => {
    try {
      return [customerId, await tools.getCustomer({ customerId })];
    } catch (e) {
      return [customerId, null];
    }
  })
);

const withEmail = [];
const byLetter = [];
const notLoaded = [];
open.forEach((o, i) => {
  const order = orderDetails[i];
  const line = { orderNumber: o.orderId, stillHas: o.atMost };
  const notes = [];
  if (o.atLeast !== o.atMost) {
    notes.push(
      `Between ${o.atLeast} and ${o.atMost}: the order also had carafes from another batch, and the return does not say which batch came back.`
    );
  }
  if (o.inTransit) notes.push(`${o.inTransit} still in transit to the customer`);
  if (o.returnAnnounced) notes.push(`return of ${o.returnAnnounced} announced but not received yet`);

  if (order.failed) {
    notLoaded.push({ ...line, error: order.failed, notes });
    return;
  }
  const customer = order.customerId ? customers.get(order.customerId) : null;
  if (order.customerId && !customer) notes.push("customer account could not be loaded, name taken from the shipping address");
  const person = customer || order.guest;
  const a = order.shippingAddress;
  line.name = (person && person.name) || a.name;
  line.email = ((person && person.email) || "").trim() || null;
  line.orderedAt = order.placedAt;
  if (!line.email) line.postalAddress = `${a.name}, ${a.street}, ${a.postalCode} ${a.city}`;
  if (notes.length) line.notes = notes;
  (line.email ? withEmail : byLetter).push(line);
});

const byDate = (a, b) => (a.orderedAt < b.orderedAt ? -1 : a.orderedAt > b.orderedAt ? 1 : 0);
withEmail.sort(byDate);
byLetter.sort(byDate);

return {
  batch: BATCH,
  productsWithThisBatch: candidates.filter((p) => affectedSkus.has(p.sku)).map((p) => ({ sku: p.sku, name: p.name })),
  productsChecked: candidates.map((p) => p.name),
  otherLundProductsNotChecked: lund.filter((p) => !candidates.includes(p)).map((p) => p.name),
  sizeFoundInProductName: sized.length > 0,
  batchesSeen: affectedSkus.size ? undefined : [...batchesSeen],
  lines: [...withEmail, ...byLetter],
  ordersWithEmail: withEmail.length,
  ordersByLetter: byLetter.length,
  carafesStillOut: open.reduce((sum, o) => sum + o.atMost, 0),
  ordersLeftOutBecauseAllReturned: ordersWithNoneLeft,
  carafesInUndeliverableParcels: undeliverable,
  ordersThatCouldNotBeLoaded: notLoaded,
};
