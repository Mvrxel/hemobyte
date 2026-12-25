const FROM = "2026-11-01";
const TO = "2026-11-30";

// Rates in cents.
const DELIVERED = 380;
const NOT_HANDED_OVER = 190;
const HEAVY_PARCEL = 500;
const HEAVY_OVER_KG = 25;
const VAT_PERCENT = 19;

const euros = (cents) => `${(cents / 100).toFixed(2)} €`;
const simplify = (name) => name.toLowerCase().replace(/[^a-z0-9]/g, "");

const clients = await tools.listClients({});
const matches = clients.filter((client) => simplify(client.name).includes("hansekurier"));
if (matches.length === 0) {
  return { problem: "Found no client called Hanse Kurier.", clients: clients.map((client) => client.name) };
}

async function readStops(clientId) {
  const all = [];
  let page = 1;
  let pageCount = 1;
  do {
    const result = await tools.listStops({ from: FROM, to: TO, clientId, page });
    all.push(...result.stops);
    pageCount = result.pageCount;
    page++;
  } while (page <= pageCount);
  return all;
}

// Normally one client; if the name fits several, each gets its own figures.
const invoices = [];
for (const client of matches) {
  const stops = await readStops(client.id);
  const count = (result) => stops.filter((stop) => stop.result === result).length;

  const delivered = count("delivered");
  const nobodyHome = count("nobody_home");
  const refused = count("refused");
  const heavyParcels = stops
    .filter((stop) => stop.result === "delivered")
    .flatMap((stop) => stop.parcels)
    .filter((parcel) => parcel.weightKg > HEAVY_OVER_KG).length;

  const deliveredCents = delivered * DELIVERED;
  const notHandedOverCents = (nobodyHome + refused) * NOT_HANDED_OVER;
  const heavyCents = heavyParcels * HEAVY_PARCEL;
  const net = deliveredCents + notHandedOverCents + heavyCents;
  const vat = Math.round((net * VAT_PERCENT) / 100);

  invoices.push({
    client: client.name,
    net: euros(net),
    vat19: euros(vat),
    total: euros(net + vat),
    breakdown: {
      delivered: { stops: delivered, amount: euros(deliveredCents) },
      nobodyHomeOrRefused: { nobodyHome, refused, amount: euros(notHandedOverCents) },
      parcelsOver25kgHandedOver: { parcels: heavyParcels, amount: euros(heavyCents) },
      cancelledUnpaid: { stops: count("cancelled") },
    },
  });
}

return { period: { from: FROM, to: TO }, invoices };
