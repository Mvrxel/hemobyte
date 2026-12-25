const parcels = [];
let page = 1;
while (page !== null) {
  const result = await tools.listDepotParcels({ depot: "NWB", page });
  parcels.push(...result.parcels);
  page = result.nextPage;
}

const describe = (p) => ({
  trackingNumber: p.trackingNumber,
  recipient: p.recipientName,
  company: p.company,
  address: `${p.street}, ${p.city}, ${p.postcode}`,
  route: p.routeCode,
  service: p.service,
  weightKg: p.weightKg,
  arrivedAt: p.arrivedAt,
  location: p.location,
});

const sameEnding = parcels.filter((p) => p.trackingNumber.trim().endsWith("4471"));
// Compare the whole first half of the postcode, so that EH6 does not match EH64 and the like.
const matches = sameEnding.filter((p) => p.postcode.trim().toUpperCase().split(/\s+/)[0] === "EH6");

if (matches.length > 0) return { matches: matches.map(describe) };
return {
  matches: [],
  parcelsSearched: parcels.length,
  sameEndingOtherPostcode: sameEnding.map(describe),
};
