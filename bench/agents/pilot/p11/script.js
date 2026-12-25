const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const withWeekday = (date) => `${WEEKDAYS[new Date(`${date}T00:00:00Z`).getUTCDay()]}, ${date}`;

// Search by last name only, so that a middle name or initial does not hide an order.
const found = await tools.searchOrders({ customerName: "Delgado" });
const rosasOrders = found.filter((order) => /\brosa\b/i.test(order.customerName));

const isTucson = (order) => order.shippingAddress.city.trim().toLowerCase() === "tucson";
const isBookcase = (item) => /book[\s-]?(case|shel[fv])/i.test(item.name);

const allBookcases = rosasOrders.flatMap((order) =>
  order.items.filter(isBookcase).map((item) => ({ order, item }))
);
const tucsonBookcases = allBookcases.filter(({ order }) => isTucson(order));
const bookcases = tucsonBookcases.length > 0 ? tucsonBookcases : allBookcases;

if (bookcases.length === 0) {
  return {
    problem: "No bookcase found in the orders of a Rosa Delgado",
    orders: rosasOrders.map((order) => ({
      orderId: order.id,
      customer: order.customerName,
      city: order.shippingAddress.city,
      placedAt: order.placedAt,
      status: order.status,
      items: order.items.map((item) => item.name),
    })),
  };
}

const results = await Promise.all(
  bookcases.map(async ({ order, item }) => {
    const row = {
      orderId: order.id,
      customer: order.customerName,
      phone: order.phone,
      shipTo: `${order.shippingAddress.street}, ${order.shippingAddress.city}, ${order.shippingAddress.state}`,
      placedAt: order.placedAt,
      orderStatus: order.status,
      item: item.name,
      quantity: item.quantity,
    };
    if (item.shipmentId === null) {
      return { ...row, shipment: null };
    }
    try {
      const shipment = await tools.getShipment({ shipmentId: item.shipmentId });
      const lastScan = shipment.events.length > 0 ? shipment.events[0] : null;
      return {
        ...row,
        shipment: {
          status: shipment.status,
          carrier: shipment.carrier,
          trackingNumber: shipment.trackingNumber,
          lastSeen: lastScan && {
            location: lastScan.location,
            timeUtc: lastScan.time,
            description: lastScan.description,
          },
          [shipment.status === "delivered" ? "deliveredOn" : "expectedOn"]: withWeekday(shipment.estimatedDate),
          originallyPromisedFor: withWeekday(shipment.promisedDate),
          laterThanPromised: shipment.estimatedDate > shipment.promisedDate,
        },
      };
    } catch (error) {
      return { ...row, shipmentId: item.shipmentId, shipmentError: error.message };
    }
  })
);

return {
  shippedToTucson: tucsonBookcases.length > 0,
  bookcasesNewestOrderFirst: results,
};
