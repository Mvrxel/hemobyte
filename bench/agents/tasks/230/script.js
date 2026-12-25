const PLACED_TO = "2025-12-24"; // before Christmas

async function findOrders(query) {
  const orders = new Map();
  for (let page = 1; ; page++) {
    const result = await tools.searchOrders({ query, placedTo: PLACED_TO, page });
    for (const order of result.orders) orders.set(order.orderNumber, order);
    if (result.orders.length === 0 || page * 20 >= result.totalCount) break;
  }
  return [...orders.values()];
}

// Postal codes of the city of Gent with its districts.
const GENT_CODES = new Set(["9000", "9030", "9031", "9032", "9040", "9041", "9042", "9050", "9051", "9052"]);
const livesInGent = ({ shippingAddress }) =>
  /\b(gent|ghent|gand)/i.test(shippingAddress.city) || GENT_CODES.has(shippingAddress.postalCode.replace(/\D/g, ""));
const isRaincoat = (item) => /rain|regen|waterproof|slicker|imperm|\bk-?way\b/i.test(item.name);

async function describe(order, namePattern) {
  let parcel = null;
  if (order.shipmentId) {
    try {
      const shipment = await tools.getShipment({ shipmentId: order.shipmentId });
      const events = [...shipment.events].sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
      parcel = {
        carrier: shipment.carrier,
        trackingNumber: shipment.trackingNumber,
        status: shipment.status,
        latestEvent: events.at(-1) ?? null,
        history: events,
      };
    } catch (error) {
      parcel = { problem: String(error?.message ?? error) };
    }
  }
  return {
    orderNumber: order.orderNumber,
    placedAt: order.placedAt,
    orderStatus: order.status,
    customer: order.customer,
    shippingAddress: order.shippingAddress,
    items: order.items.map(({ name, size, quantity }) => ({ name, size, quantity })),
    matches: {
      name: namePattern.test(order.customer.name),
      gent: livesInGent(order),
      raincoat: order.items.some(isRaincoat),
    },
    parcel: parcel ?? "No parcel yet: the order has not left the warehouse",
  };
}

function pick(orders, namePattern) {
  const newestFirst = [...orders].sort((a, b) => Date.parse(b.placedAt) - Date.parse(a.placedAt));
  const full = newestFirst.filter(
    (order) => namePattern.test(order.customer.name) && livesInGent(order) && order.items.some(isRaincoat),
  );
  const underway = full.filter((order) => order.status === "shipped" || order.status === "processing");
  return { newestFirst, full, underway };
}

let namePattern = /\bmarleen\b/i;
let found = pick(await findOrders("Marleen"), namePattern);
let searchedFor = "Marleen";
if (found.full.length === 0) {
  // The name was only heard on the phone, so also try Marlene, Marleine and the like.
  const similarPattern = /\bmarle/i;
  const similar = pick(await findOrders("Marle"), similarPattern);
  if (similar.full.length > 0 || found.newestFirst.length === 0) {
    namePattern = similarPattern;
    found = similar;
    searchedFor = "names starting with Marle";
  }
}

// Orders still under way fit best. A delivered one can still be hers if the parcel went astray.
const best = found.underway.length > 0 ? found.underway : found.full;
const others =
  best.length > 0
    ? found.full.filter((order) => !best.includes(order))
    : found.newestFirst.filter((order) => livesInGent(order) || order.items.some(isRaincoat));

return {
  searchedFor,
  ordersFoundByName: found.newestFirst.length,
  matches: await Promise.all(best.slice(0, 10).map((order) => describe(order, namePattern))),
  // With matches: further raincoat orders of a Marleen in Gent that were delivered or cancelled.
  // Without matches: orders where only the city or only the raincoat fits.
  otherCandidatesCount: others.length,
  otherCandidates: await Promise.all(others.slice(0, 5).map((order) => describe(order, namePattern))),
};
