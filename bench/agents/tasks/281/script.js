const TODAY = "2026-05-05";
const isVelotech = (supplier) => supplier.toLowerCase().replace(/[^a-z0-9]/g, "").includes("velotech");
const itemKey = (number) => number.replace(/\s+/g, "").toUpperCase();

const todaysNotes = (await tools.listDeliveryNotes({ from: TODAY, to: TODAY })).filter((note) => isVelotech(note.supplier));
if (!todaysNotes.length) {
  const recent = await tools.listDeliveryNotes({ from: "2026-04-21", to: TODAY });
  return {
    problem: "No delivery from Velotech was booked in today",
    recentDeliveries: recent.map((n) => ({ id: n.id, supplier: n.supplier, purchaseOrderId: n.purchaseOrderId, receivedAt: n.receivedAt })),
  };
}

const orderIds = [...new Set(todaysNotes.map((note) => note.purchaseOrderId))];
const orders = await Promise.all(orderIds.map((purchaseOrderId) => tools.getPurchaseOrder({ purchaseOrderId })));

// Part of an order may have come in on an earlier day.
const firstOrderDay = orders.map((order) => order.orderedOn.slice(0, 10)).sort()[0];
const todaysIds = new Set(todaysNotes.map((note) => note.id));
const earlierNotes =
  firstOrderDay <= TODAY
    ? (await tools.listDeliveryNotes({ from: firstOrderDay, to: TODAY })).filter(
        (note) => !todaysIds.has(note.id) && orderIds.includes(note.purchaseOrderId),
      )
    : [];

const products = [];
let page = 1;
while (page !== null) {
  const result = await tools.listProducts({ page });
  products.push(...result.products);
  page = result.nextPage;
}
const productByPart = new Map(products.map((p) => [p.partNumber, p]));
const productsByItem = new Map();
for (const product of products) {
  if (!product.supplierItemNumber || !isVelotech(product.supplier)) continue;
  const key = itemKey(product.supplierItemNumber);
  productsByItem.set(key, [...(productsByItem.get(key) ?? []), product]);
}

const mismatches = [];
let matchingArticles = 0;

for (const [index, purchaseOrderId] of orderIds.entries()) {
  const rows = new Map();
  const rowFor = (key, details) => {
    if (!rows.has(key)) rows.set(key, { ...details, ordered: 0, deliveredToday: 0, deliveredEarlier: 0 });
    return rows.get(key);
  };

  for (const line of orders[index].lines) {
    const product = productByPart.get(line.partNumber);
    rowFor(`part:${line.partNumber}`, {
      partNumber: line.partNumber,
      name: product?.name ?? null,
      supplierItemNumber: product?.supplierItemNumber ?? null,
    }).ordered += line.quantity;
  }

  const count = (notes, field) => {
    for (const note of notes) {
      if (note.purchaseOrderId !== purchaseOrderId) continue;
      for (const line of note.cartons.flatMap((carton) => carton.lines)) {
        const key = itemKey(line.supplierItemNumber);
        const found = productsByItem.get(key) ?? [];
        const product = found.find((p) => rows.has(`part:${p.partNumber}`)) ?? found[0];
        const row = product
          ? rowFor(`part:${product.partNumber}`, {
              partNumber: product.partNumber,
              name: product.name,
              supplierItemNumber: product.supplierItemNumber,
            })
          : rowFor(`item:${key}`, {
              partNumber: null,
              name: line.description,
              supplierItemNumber: line.supplierItemNumber,
              note: "This supplier number belongs to none of our products",
            });
        row[field] += line.quantity;
      }
    }
  };
  count(todaysNotes, "deliveredToday");
  count(earlierNotes, "deliveredEarlier");

  for (const row of rows.values()) {
    const { deliveredToday, deliveredEarlier, ...rest } = row;
    const delivered = deliveredToday + deliveredEarlier;
    if (delivered === row.ordered) {
      matchingArticles++;
      continue;
    }
    mismatches.push({
      purchaseOrderId,
      ...rest,
      delivered,
      difference: delivered - row.ordered,
      neverOrdered: row.ordered === 0,
      ...(deliveredEarlier > 0 && { deliveredToday, deliveredEarlier }),
      ...(row.partNumber !== null &&
        !row.supplierItemNumber && { note: "No supplier number on file, so it could not be matched with the delivery note" }),
    });
  }
}

mismatches.sort(
  (a, b) =>
    (a.partNumber === null) - (b.partNumber === null) ||
    String(a.partNumber ?? a.supplierItemNumber).localeCompare(String(b.partNumber ?? b.supplierItemNumber), "en", { numeric: true }),
);

return {
  deliveryNotes: todaysNotes.map((n) => ({ id: n.id, receivedAt: n.receivedAt, purchaseOrderId: n.purchaseOrderId, cartons: n.cartons.length })),
  earlierDeliveriesForTheSameOrder: earlierNotes.map((n) => ({ id: n.id, receivedAt: n.receivedAt, purchaseOrderId: n.purchaseOrderId })),
  orders: orders.map((o) => ({ id: o.id, supplier: o.supplier, orderedOn: o.orderedOn, status: o.status })),
  matchingArticles,
  mismatches,
};
