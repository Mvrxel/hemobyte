// Keyed by order number, so an order that moves to the next page while we read is not counted twice.
const orders = new Map();
let page = 1;
while (page !== null) {
  const result = await tools.listOrders({ paymentStatus: "paid", shippingStatus: "not_shipped", page });
  for (const order of result.orders) orders.set(order.number, order);
  page = result.nextPage;
}

const products = new Map();
for (const order of orders.values()) {
  for (const line of order.lines) {
    let product = products.get(line.sku);
    if (!product) {
      product = { sku: line.sku, title: line.title, needed: 0, orders: new Set() };
      products.set(line.sku, product);
    }
    product.needed += line.quantity;
    product.orders.add(order.number);
  }
}

const skus = [...products.keys()];
const batches = [];
for (let i = 0; i < skus.length; i += 25) batches.push(skus.slice(i, i + 25));
const stockResults = await Promise.all(batches.map((batch) => tools.getStock({ skus: batch })));
const stock = new Map(stockResults.flatMap((result) => result.items).map((item) => [item.sku, item]));

const pickingList = [...products.values()].map((product) => {
  const item = stock.get(product.sku);
  // onHand still includes the pieces for these orders, so it compares directly with what is needed.
  const onHand = item ? item.onHand : null;
  return {
    shelf: item?.shelf ?? null,
    sku: product.sku,
    title: item?.title ?? product.title,
    needed: product.needed,
    orders: [...product.orders].sort((a, b) => a.localeCompare(b, "en", { numeric: true })),
    onHand,
    notEnough: onHand === null ? "no stock record" : product.needed > onHand,
    missing: onHand === null ? null : Math.max(0, product.needed - onHand),
  };
});

pickingList.sort((a, b) => {
  if ((a.shelf === null) !== (b.shelf === null)) return a.shelf === null ? 1 : -1;
  return (a.shelf ?? "").localeCompare(b.shelf ?? "") || a.title.localeCompare(b.title);
});

return {
  orderCount: orders.size,
  pickingList,
  customerNotes: [...orders.values()]
    .filter((order) => order.note)
    .map((order) => ({ order: order.number, note: order.note })),
};
