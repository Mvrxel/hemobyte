const searchAll = async (query) => {
  const found = [];
  let page = 1;
  while (page !== null) {
    const result = await tools.searchOrders({ query, placedFrom: "2025-11-01", placedTo: "2025-12-08", page });
    found.push(...result.orders);
    page = result.nextPage;
  }
  return found;
};

const lists = await Promise.all(["marit", "margit"].map(searchAll));
const orders = [...new Map(lists.flat().map((o) => [o.orderNumber, o])).values()];

const osloDate = (time) =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Oslo", year: "numeric", month: "2-digit", day: "2-digit" })
    .format(new Date(time));

const checked = orders.map((order) => {
  const placedOn = osloDate(order.placedAt);
  const criteria = {
    firstName: /(^|[\s,-])(marit|margit)h?([\s,-]|$)/i.test(order.customer.name),
    bergen: /\bbergen\b/i.test(order.shippingAddress.city),
    mossGreenWoolBlanket: order.items.some((item) => {
      const text = `${item.title} ${item.variant ?? ""}`;
      return /moss/i.test(text) && /wool/i.test(text) && /blanket|throw/i.test(text);
    }),
    lateNovember: placedOn >= "2025-11-16" && placedOn <= "2025-11-30",
  };
  const notMatching = Object.keys(criteria).filter((key) => !criteria[key]);
  return { order, placedOn, notMatching };
});

const exact = checked.filter((x) => x.notMatching.length === 0);
// Without a full match, show the orders that miss only one of the details.
const shown = exact.length > 0 ? exact : checked.filter((x) => x.notMatching.length === 1).slice(0, 10);

const track = async (trackingNumber) => {
  if (trackingNumber === null) return { note: "Not handed to the carrier yet" };
  try {
    const parcel = await tools.trackParcel({ trackingNumber });
    const events = [...parcel.events].sort((a, b) => new Date(b.time) - new Date(a.time));
    return {
      trackingNumber,
      status: parcel.status,
      pickupPoint: parcel.pickupPoint,
      latestEvents: events.slice(0, 3),
    };
  } catch (error) {
    return { trackingNumber, error: `Tracking failed: ${error.message}` };
  }
};

const results = await Promise.all(
  shown.map(async ({ order, placedOn, notMatching }) => ({
    orderNumber: order.orderNumber,
    customer: order.customer,
    shippingAddress: order.shippingAddress,
    placedOn,
    orderStatus: order.status,
    items: order.items,
    notMatching,
    parcel: await track(order.trackingNumber),
  }))
);

return {
  ordersChecked: orders.length,
  fullMatches: exact.length,
  orders: results,
};
