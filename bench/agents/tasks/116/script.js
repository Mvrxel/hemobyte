const MONTHS = ["2026-07", "2026-08", "2026-09"];

const listDamageClaims = async () => {
  const all = [];
  let page = 1;
  while (page !== null) {
    const result = await tools.listClaims({
      shippedFrom: "2026-07-01",
      shippedTo: "2026-09-30",
      type: "damage",
      page,
    });
    all.push(...result.claims);
    page = result.nextPage;
  }
  return all;
};

const [carriers, volumes, allClaims] = await Promise.all([
  tools.listCarriers({}),
  Promise.all(MONTHS.map((month) => tools.getMonthlyVolumes({ month }))),
  listDamageClaims(),
]);
const claims = allClaims.filter((claim) => claim.status !== "withdrawn");

// One entry per carrier, also for carriers that shipped for us but are no longer under contract
const records = new Map(
  carriers.map((carrier) => [carrier.id, { carrier: carrier.name, shipments: 0, claims: 0, claimed: 0 }])
);
const recordFor = (carrierId) => {
  if (!records.has(carrierId)) {
    records.set(carrierId, { carrier: `${carrierId} (not in the carrier list)`, shipments: 0, claims: 0, claimed: 0 });
  }
  return records.get(carrierId);
};

for (const row of volumes.flat()) recordFor(row.carrierId).shipments += row.shipments;
for (const claim of claims) {
  const record = recordFor(claim.carrierId);
  record.claims += 1;
  record.claimed += claim.amountClaimed;
}

const summarize = (record) => ({
  carrier: record.carrier,
  shipments: record.shipments,
  damageClaims: record.claims,
  claimsPer1000: record.shipments > 0 ? Math.round((record.claims / record.shipments) * 10000) / 10 : null,
  averageClaimed: record.claims > 0 ? Math.round(record.claimed / record.claims) : null,
});

const all = [...records.values()];
const rate = (record) => (record.shipments > 0 ? record.claims / record.shipments : Infinity);
const ranked = all
  .filter((record) => record.shipments > 0 || record.claims > 0)
  .sort((a, b) => (rate(a) === rate(b) ? b.shipments - a.shipments : rate(b) - rate(a)));

const total = all.reduce(
  (sum, record) => ({
    carrier: "All carriers",
    shipments: sum.shipments + record.shipments,
    claims: sum.claims + record.claims,
    claimed: sum.claimed + record.claimed,
  }),
  { carrier: "All carriers", shipments: 0, claims: 0, claimed: 0 }
);

return {
  period: "Shipped 2026-07-01 to 2026-09-30",
  carriers: ranked.map(summarize),
  total: summarize(total),
  carriersWithoutShipments: all
    .filter((record) => record.shipments === 0 && record.claims === 0)
    .map((record) => record.carrier),
  withdrawnClaimsLeftOut: allClaims.length - claims.length,
};
