const FROM = "2026-07-01";
const TO = "2026-09-30";
const MIN_SOLD = 20;

const allPages = async (load) => {
  const first = await load(1);
  const rest = await Promise.all(
    Array.from({ length: Math.max(0, first.pageCount - 1) }, (_, i) => load(i + 2))
  );
  return [first, ...rest];
};

// Returns can be registered weeks after the order, so they are read up to today
const [products, orderPages, returnPages] = await Promise.all([
  tools.listProducts({}),
  allPages((page) => tools.listOrders({ placedFrom: FROM, placedTo: TO, page })),
  allPages((page) => tools.listReturns({ requestedFrom: FROM, page })),
]);

const productById = new Map(products.map((p) => [p.id, p]));
const orders = orderPages.flatMap((p) => p.orders).filter((o) => o.status === "completed");
const orderIds = new Set(orders.map((o) => o.id));
const returns = returnPages
  .flatMap((p) => p.returns)
  .filter((r) => r.status !== "withdrawn" && orderIds.has(r.orderId));

const stats = new Map();
const statsFor = (productId) => {
  if (!stats.has(productId)) {
    stats.set(productId, { productId, sold: 0, returned: 0, notReceivedYet: 0, reasons: {}, noReason: 0 });
  }
  return stats.get(productId);
};

for (const order of orders) {
  for (const line of order.lines) statsFor(line.productId).sold += line.quantity;
}
for (const r of returns) {
  const s = statsFor(r.productId);
  s.returned += r.quantity;
  if (r.status === "registered") s.notReceivedYet += r.quantity;
  if (r.reason === null) s.noReason += 1;
  else s.reasons[r.reason] = (s.reasons[r.reason] ?? 0) + 1;
}

const ranked = [...stats.values()]
  .filter((s) => s.sold >= MIN_SOLD)
  .sort((a, b) => b.returned / b.sold - a.returned / a.sold || b.returned - a.returned);

const describe = (s) => {
  const product = productById.get(s.productId);
  const highest = Math.max(0, ...Object.values(s.reasons));
  return {
    product: product?.name ?? s.productId,
    brand: product?.brand ?? null,
    category: product?.category ?? null,
    stillSold: product?.active ?? null,
    piecesSold: s.sold,
    piecesReturned: s.returned,
    ofWhichNotReceivedYet: s.notReceivedYet,
    returnPercent: Math.round((s.returned / s.sold) * 1000) / 10,
    // More than one entry means a tie
    topReasons: Object.keys(s.reasons).filter((reason) => s.reasons[reason] === highest),
    returnsPerReason: s.reasons,
    returnsWithoutReason: s.noReason,
  };
};

return {
  period: { from: FROM, to: TO },
  completedOrders: orders.length,
  productsWithEnoughSales: ranked.length,
  topFive: ranked.slice(0, 5).map(describe),
  next: ranked.slice(5, 7).map(describe),
};
