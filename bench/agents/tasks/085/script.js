const readPeriod = async (departureFrom, departureTo) => {
  const first = await tools.listTravelTransactions({ departureFrom, departureTo, page: 1 });
  const transactions = [...first.transactions];
  for (let page = 2; page <= first.totalPages; page++) {
    const next = await tools.listTravelTransactions({ departureFrom, departureTo, page });
    transactions.push(...next.transactions);
  }
  return transactions;
};

const [lastYear, thisYear, { costCentres }] = await Promise.all([
  readPeriod("2025-07-01", "2025-09-30"),
  readPeriod("2026-07-01", "2026-09-30"),
  tools.listCostCentres({}),
]);

const centreById = new Map(costCentres.map((c) => [c.id, c]));

// If the cost centre is empty on a sale or refund, take it from the other half of the same booking.
const centreIdByBooking = new Map();
for (const t of [...lastYear, ...thisYear]) {
  if (t.costCentreId) centreIdByBooking.set(t.bookingNumber, t.costCentreId);
}

// Sums are in pence. Refunds are negative, so adding everything up gives the net spend.
const newSum = () => ({ lastYear: 0, thisYear: 0 });
const divisions = new Map();
const unassigned = { ...newSum(), transactions: 0 };

const add = (transactions, year) => {
  for (const t of transactions) {
    const pence = Math.round(t.amount * 100);
    const centre = centreById.get(t.costCentreId || centreIdByBooking.get(t.bookingNumber));
    if (!centre) {
      unassigned[year] += pence;
      unassigned.transactions++;
      continue;
    }
    if (!divisions.has(centre.division)) divisions.set(centre.division, { ...newSum(), centres: new Map() });
    const division = divisions.get(centre.division);
    division[year] += pence;
    if (!division.centres.has(centre.id)) division.centres.set(centre.id, { ...newSum(), centre });
    division.centres.get(centre.id)[year] += pence;
  }
};
add(lastYear, "lastYear");
add(thisYear, "thisYear");

const change = (s) => s.thisYear - s.lastYear;
const figures = (s) => ({
  q3Of2025: s.lastYear / 100,
  q3Of2026: s.thisYear / 100,
  change: change(s) / 100,
  changePercent: s.lastYear > 0 ? Math.round((change(s) / s.lastYear) * 1000) / 10 : null,
});

const ranking = [...divisions]
  .map(([name, sums]) => ({ name, ...sums }))
  .sort((a, b) => change(b) - change(a));
if (ranking.length === 0) {
  return { problem: "No travel transactions with a cost centre found in either period", unassigned };
}

const top = ranking[0];
const centres = [...top.centres.values()].sort((a, b) => change(b) - change(a));
const lead = ranking.length > 1 ? change(top) - change(ranking[1]) : null;

return {
  note: "Pounds including VAT, by departure date (1 July to 30 September), net of refunds",
  anyDivisionWentUp: change(top) > 0,
  division: { name: top.name, ...figures(top) },
  mainCostCentre: {
    id: centres[0].centre.id,
    name: centres[0].centre.name,
    manager: centres[0].centre.manager,
    active: centres[0].centre.active,
    ...figures(centres[0]),
    shareOfDivisionIncreasePercent:
      change(top) > 0 ? Math.round((change(centres[0]) / change(top)) * 1000) / 10 : null,
  },
  otherCostCentresOfDivision: centres.slice(1).map((c) => ({ id: c.centre.id, name: c.centre.name, ...figures(c) })),
  allDivisions: ranking.map((d) => ({ name: d.name, ...figures(d) })),
  withoutCostCentre: {
    transactions: unassigned.transactions,
    ...figures(unassigned),
    // True if this money could put another division first, depending on where it belongs.
    couldChangeTheAnswer:
      lead !== null && Math.max(unassigned.thisYear, 0) + Math.max(unassigned.lastYear, 0) >= lead,
  },
  transactionsRead: { q3Of2025: lastYear.length, q3Of2026: thisYear.length },
};
