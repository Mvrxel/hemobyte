const FROM = "2025-01-01";
const TO = "2026-06-18";
const MIN_FLIGHTS = 5;

const { flights } = await tools.getFlightLog({ from: FROM, to: TO });

const delaysByAirline = new Map();
for (const flight of flights) {
  if (flight.status !== "flown" || flight.arrivalDelayMinutes === null) continue;
  const airline = flight.airline.trim();
  const delays = delaysByAirline.get(airline) ?? [];
  delays.push(Math.max(0, flight.arrivalDelayMinutes));
  delaysByAirline.set(airline, delays);
}

const airlines = [...delaysByAirline].map(([airline, delays]) => ({
  airline,
  flights: delays.length,
  average: delays.reduce((sum, minutes) => sum + minutes, 0) / delays.length,
  longestDelayMinutes: Math.max(...delays),
}));

const ranking = airlines
  .filter((a) => a.flights >= MIN_FLIGHTS)
  .sort((a, b) => b.average - a.average);

return {
  period: { from: FROM, to: TO },
  leastPunctual: ranking.filter((a) => a.average === ranking[0].average).map((a) => a.airline),
  ranking: ranking.map(({ average, ...rest }) => ({
    ...rest,
    averageDelayMinutes: Number(average.toFixed(1)),
  })),
  tooFewFlights: airlines
    .filter((a) => a.flights < MIN_FLIGHTS)
    .map((a) => ({ airline: a.airline, flights: a.flights })),
};
