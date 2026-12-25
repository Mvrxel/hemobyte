const factors = await tools.getEmissionFactors({ year: 2025 });
const factorByMode = new Map(factors.map((f) => [f.mode, f]));

const transports = [];
let page = 1;
let pageCount = 1;
do {
  const result = await tools.listOutboundTransports({ from: "2025-01-01", to: "2025-12-31", page });
  transports.push(...result.transports);
  pageCount = result.pageCount;
  page++;
} while (page <= pageCount);

const completed = transports.filter((t) => t.status !== "cancelled");

// Grams of CO2e per mode and quarter, rounded only for the table.
const gramsByMode = new Map();
const withoutFactor = new Map();
for (const t of completed) {
  const tonneKm = (t.weightKg / 1000) * t.distanceKm;
  const factor = factorByMode.get(t.mode);
  if (!factor) {
    const entry = withoutFactor.get(t.mode) ?? { mode: t.mode, trips: 0, tonneKm: 0 };
    entry.trips++;
    entry.tonneKm += tonneKm;
    withoutFactor.set(t.mode, entry);
    continue;
  }
  const quarter = Math.floor((Number(t.departedOn.slice(5, 7)) - 1) / 3);
  if (!gramsByMode.has(t.mode)) gramsByMode.set(t.mode, [0, 0, 0, 0]);
  gramsByMode.get(t.mode)[quarter] += tonneKm * factor.gramsCo2ePerTonneKm;
}

const tonnes = (grams) =>
  (grams / 1e6).toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const row = (label, quarters) => {
  const year = quarters.reduce((sum, grams) => sum + grams, 0);
  return `| ${[label, ...quarters.map(tonnes), tonnes(year)].join(" | ")} |`;
};

const allModes = ["road", "rail", "sea", "air"];
const usedModes = allModes.filter((mode) => gramsByMode.has(mode));
const totals = [0, 1, 2, 3].map((q) => usedModes.reduce((sum, mode) => sum + gramsByMode.get(mode)[q], 0));

const table = [
  "| t CO2e | Q1 | Q2 | Q3 | Q4 | 2025 |",
  "|---|---:|---:|---:|---:|---:|",
  ...usedModes.map((mode) => row(mode[0].toUpperCase() + mode.slice(1), gramsByMode.get(mode))),
  row("Total", totals),
].join("\n");

return {
  table,
  note: "Totals are calculated from unrounded values, so they can differ by 0.1 from the sum of the rounded cells.",
  tripsCounted: completed.length - [...withoutFactor.values()].reduce((sum, m) => sum + m.trips, 0),
  cancelledTripsLeftOut: transports.length - completed.length,
  modesWithoutTrips: allModes.filter((mode) => !completed.some((t) => t.mode === mode)),
  // If not empty, these trips are missing from the table because no 2025 factor is approved for their mode.
  modesWithoutApprovedFactor: [...withoutFactor.values()],
  factorsUsed: factors.filter((f) => gramsByMode.has(f.mode)),
};
