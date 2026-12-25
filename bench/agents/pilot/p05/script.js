const orderNumber = 20817;
const [order, { shipments }] = await Promise.all([
  tools.getOrder({ orderNumber }),
  tools.listShipments({ orderNumber }),
]);

const addDays = (day, n) => new Date(Date.parse(day) + n * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

// The items can come in different parcels, so each one has its own delivery day and its own last return day.
return {
  today: "2026-11-10",
  orderNumber,
  customer: order.customer.name,
  orderStatus: order.status,
  items: order.items.map((item) => ({
    name: item.name,
    size: item.size,
    quantity: item.quantity,
    parcels: shipments
      .filter((s) => s.itemIds.includes(item.id))
      .map((s) => ({
        status: s.status,
        shippedOn: s.shippedOn,
        deliveredOn: s.deliveredOn,
        lastReturnDay: s.deliveredOn ? addDays(s.deliveredOn, 30) : null,
      })),
  })),
};
