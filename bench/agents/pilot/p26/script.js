const YESTERDAY = "2026-04-15";

const addTo = (map, key, quantity) => map.set(key, (map.get(key) ?? 0) + quantity);

const { receipts } = await tools.listGoodsReceipts({ date: YESTERDAY });

// Received pieces per order and item, over all trucks and lots
const receivedByPo = new Map();
for (const receipt of receipts) {
  if (!receivedByPo.has(receipt.poNumber)) receivedByPo.set(receipt.poNumber, new Map());
  const received = receivedByPo.get(receipt.poNumber);
  for (const line of receipt.lines) addTo(received, line.sku, line.quantity);
}

const ordersNotFound = [];
const orders = await Promise.all(
  [...receivedByPo.keys()].map(async (poNumber) => {
    try {
      return await tools.getPurchaseOrder({ poNumber });
    } catch (error) {
      ordersNotFound.push({ poNumber, error: error.message });
      return { poNumber, supplierId: null, lines: [] };
    }
  })
);

const differences = [];
for (const order of orders) {
  const received = receivedByPo.get(order.poNumber);
  const ordered = new Map();
  for (const line of order.lines) addTo(ordered, line.sku, line.quantity);

  for (const sku of new Set([...ordered.keys(), ...received.keys()])) {
    const orderedQuantity = ordered.get(sku) ?? 0;
    const receivedQuantity = received.get(sku) ?? 0;
    if (orderedQuantity === receivedQuantity) continue;
    differences.push({
      supplierId: order.supplierId,
      poNumber: order.poNumber,
      sku,
      ordered: orderedQuantity,
      received: receivedQuantity,
      kind: !ordered.has(sku) ? "never ordered" : receivedQuantity === 0 ? "not delivered" : receivedQuantity < orderedQuantity ? "too few" : "too many",
    });
  }
}

const skus = [...new Set(differences.map((d) => d.sku))];
const skuChunks = [];
for (let i = 0; i < skus.length; i += 50) skuChunks.push(skus.slice(i, i + 50));
const supplierIds = [...new Set(differences.map((d) => d.supplierId).filter(Boolean))];

const [productAnswers, suppliers] = await Promise.all([
  Promise.all(skuChunks.map((chunk) => tools.getProducts({ skus: chunk }))),
  Promise.all(supplierIds.map((supplierId) => tools.getSupplier({ supplierId }))),
]);
const productNames = new Map(productAnswers.flatMap((a) => a.products).map((p) => [p.sku, p.name]));
const supplierNames = new Map(suppliers.map((s) => [s.id, s.name]));

const rows = differences
  .map((d) => ({
    supplier: supplierNames.get(d.supplierId) ?? "unknown",
    poNumber: d.poNumber,
    item: productNames.get(d.sku) ?? "not in the product data",
    sku: d.sku,
    ordered: d.ordered,
    received: d.received,
    kind: d.kind,
  }))
  .sort(
    (a, b) =>
      a.supplier.localeCompare(b.supplier) ||
      a.poNumber.localeCompare(b.poNumber) ||
      a.item.localeCompare(b.item)
  );

return {
  date: YESTERDAY,
  receiptsChecked: receipts.length,
  ordersChecked: orders.length,
  differences: rows,
  ordersNotFound,
};
