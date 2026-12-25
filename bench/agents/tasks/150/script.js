const [{ harvests: harvests2025 }, { harvests: harvests2026 }] = await Promise.all([
  tools.listHarvests({ year: 2025 }),
  tools.listHarvests({ year: 2026 }),
]);

const grams = (h) => (h.unit === "kg" ? h.amount * 1000 : h.amount);
const toKg = (g) => Math.round(g) / 1000;

const crops = new Map();
function add(harvests, year) {
  for (const h of harvests) {
    if (!crops.has(h.crop)) crops.set(h.crop, { 2025: 0, 2026: 0 });
    crops.get(h.crop)[year] += grams(h);
  }
}
add(harvests2025, 2025);
add(harvests2026, 2026);

const makeRow = (g2025, g2026) => ({
  kg2025: toKg(g2025),
  kg2026: toKg(g2026),
  differenceKg: toKg(Math.round(g2026) - Math.round(g2025)),
});

const rows = [...crops]
  .map(([crop, g]) => ({ crop, ...makeRow(g[2025], g[2026]) }))
  .sort((a, b) => b.differenceKg - a.differenceKg || a.crop.localeCompare(b.crop));

const total = (harvests) => harvests.reduce((sum, h) => sum + grams(h), 0);

return {
  rows,
  totals: makeRow(total(harvests2025), total(harvests2026)),
  // 2026 only runs to 31 October so far, so late harvests in 2025 have no counterpart yet.
  kgHarvestedAfter31October2025: toKg(total(harvests2025.filter((h) => h.date > "2025-10-31"))),
  lastHarvest2026: harvests2026.length > 0 ? harvests2026[harvests2026.length - 1].date : null,
};
