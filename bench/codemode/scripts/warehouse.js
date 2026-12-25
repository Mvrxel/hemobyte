async ({ warehouse }) => {
  // The inventory tool returns its result as a JSON string
  const [inventoryText, salesText] = await Promise.all([exportInventory({ warehouse }), exportSales({ warehouse, days: 30 })]);
  const inventory = JSON.parse(inventoryText);
  const sales = JSON.parse(salesText);

  const soldBySku = new Map();
  for (const sale of sales) {
    soldBySku.set(sale.sku, (soldBySku.get(sale.sku) || 0) + sale.quantity);
  }

  const reorder = [];
  const slowMovers = [];
  for (const item of inventory) {
    const sold = soldBySku.get(item.sku) || 0;
    const perDay = sold / 30;
    const daysLeft = perDay > 0 ? item.quantity / perDay : Infinity;
    if (daysLeft < item.supplier.leadTimeDays + 7) {
      const amount = Math.ceil(perDay * (item.supplier.leadTimeDays + 30) - item.quantity);
      reorder.push({ sku: item.sku, supplier: item.supplier.name, amount, cost: amount * item.unitCost });
    } else if (sold === 0 && item.quantity > 40) {
      slowMovers.push(item.sku);
    }
  }

  const bySupplier = Object.groupBy(reorder, (r) => r.supplier);
  const orders = Object.entries(bySupplier).map(([supplier, items]) => ({
    supplier,
    items: items.map(({ sku, amount }) => ({ sku, amount })),
    total: Math.round(items.reduce((sum, i) => sum + i.cost, 0) * 100) / 100,
  }));
  orders.sort((a, b) => b.total - a.total);
  const created = [];
  for (const order of orders) created.push(await createPurchaseOrder(order));
  return { purchaseOrders: created.map((c) => c.id), reordered: reorder.length, slowMovers: slowMovers.length, total: orders.reduce((s, o) => s + o.total, 0).toFixed(2) };
}
