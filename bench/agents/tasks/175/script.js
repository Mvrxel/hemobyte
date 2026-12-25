const flights = [];
let cursor;
do {
  const page = await tools.listFlights({
    from: "2026-01-01",
    to: "2026-06-30",
    ...(cursor ? { cursor } : {}),
  });
  flights.push(...page.flights);
  cursor = page.nextCursor;
} while (cursor);

const flown = flights.filter((f) => f.status === "flown");

// One lookup per pair of cities, because the direction does not matter.
const pairKey = (f) => JSON.stringify([f.origin.city, f.destination.city].sort());
const pairs = [...new Set(flown.map(pairKey))];
const rail = new Map();
for (let i = 0; i < pairs.length; i += 10) {
  await Promise.all(
    pairs.slice(i, i + 10).map(async (key) => {
      const [fromCity, toCity] = JSON.parse(key);
      const { connection } = await tools.findRailConnection({ fromCity, toCity });
      rail.set(key, connection);
    }),
  );
}

const directorates = new Map();
const routes = new Map();
let totalFlights = 0;
let totalSavedKg = 0;

for (const flight of flown) {
  let row = directorates.get(flight.directorate);
  if (!row) {
    row = { directorate: flight.directorate, flightsTaken: 0, flightsAgainstRule: 0, savedKg: 0 };
    directorates.set(flight.directorate, row);
  }
  row.flightsTaken++;

  const key = pairKey(flight);
  const connection = rail.get(key);
  if (!connection || connection.fastestMinutes >= 240) continue;

  const savedKg = flight.co2Kg - connection.co2Kg;
  row.flightsAgainstRule++;
  row.savedKg += savedKg;
  totalFlights++;
  totalSavedKg += savedKg;

  const route = routes.get(key) ?? {
    route: JSON.parse(key).join(" - "),
    trainMinutes: connection.fastestMinutes,
    flights: 0,
  };
  route.flights++;
  routes.set(key, route);
}

return {
  period: "2026-01-01 to 2026-06-30",
  byDirectorate: [...directorates.values()]
    .sort(
      (a, b) =>
        b.flightsAgainstRule - a.flightsAgainstRule ||
        b.savedKg - a.savedKg ||
        a.directorate.localeCompare(b.directorate),
    )
    .map((row) => ({ ...row, savedKg: Math.round(row.savedKg) })),
  // Rounded from the exact sum, so it can differ slightly from the sum of the rounded rows.
  total: { flightsTaken: flown.length, flightsAgainstRule: totalFlights, savedKg: Math.round(totalSavedKg) },
  cancelledFlightsLeftOut: flights.length - flown.length,
  routesAgainstRule: [...routes.values()].sort((a, b) => b.flights - a.flights),
};
