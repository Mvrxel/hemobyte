async ({ customerIds, since }) => {
  // Load the customers and their orders in parallel, then build a revenue report
  const customers = await Promise.all(customerIds.map((id) => getCustomer({ id })));
  const orderLists = await Promise.all(
    customers.map((customer) => listOrders({ customerId: customer.id, since, status: ["paid", "refunded"] }))
  );

  const byCategory = {};
  const rows = customers.map((customer, index) => {
    const orders = orderLists[index].orders;
    let revenue = 0;
    let refunds = 0;
    for (const order of orders) {
      const sign = order.status === "refunded" ? -1 : 1;
      for (const line of order.lines) {
        const amount = line.quantity * line.unitPrice * sign;
        if (sign > 0) revenue += amount;
        else refunds -= amount;
        byCategory[line.category] = (byCategory[line.category] || 0) + amount;
      }
    }
    return {
      customer: customer.name,
      country: customer.address.country,
      orders: orders.length,
      revenue: Math.round(revenue * 100) / 100,
      refunds: Math.round(refunds * 100) / 100,
      lastOrder: orders.map((o) => o.placedAt).sort().at(-1) ?? null,
    };
  });

  rows.sort((a, b) => b.revenue - a.revenue);
  const total = rows.reduce((sum, row) => sum + row.revenue - row.refunds, 0);
  const categories = Object.entries(byCategory)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5)
    .map(([name, amount]) => `${name}: ${amount.toFixed(2)}`);

  const lines = rows.map((r) => `| ${r.customer} | ${r.country} | ${r.orders} | ${r.revenue.toFixed(2)} |`);
  const markdown = ["| Customer | Country | Orders | Revenue |", "| --- | --- | --- | --- |", ...lines].join("\n");
  const saved = await saveReport({ title: `Revenue since ${since}`, markdown });

  return { reportId: saved.id, total: Math.round(total * 100) / 100, categories, top: rows.slice(0, 3) };
}
