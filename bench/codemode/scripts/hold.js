async ({ status }) => {
  // Load the open orders, then ask a person before cancelling them
  const { orders } = await listOrders({ status });
  const stale = orders.filter((order) => order.ageInDays > 30);
  const { approved } = await askForApproval({ message: `Cancel ${stale.length} orders?` });
  return approved ? { cancelled: stale.length } : { cancelled: 0 };
}
