const { entries } = await tools.listLedgerEntries({ from: "2025-08-01", to: "2026-07-31" });

// Add up in cents so that the sums stay exact.
const totals = new Map();
for (const entry of entries) {
  if (entry.voided || !entry.fundraiser) continue;
  const name = entry.fundraiser.trim().replace(/\s+/g, " ");
  const key = name.toLowerCase();
  if (!totals.has(key)) totals.set(key, { name, inCents: 0, outCents: 0 });
  const total = totals.get(key);
  const cents = Math.round(entry.amount * 100);
  if (entry.direction === "in") total.inCents += cents;
  else total.outCents += cents;
}

const fundraisers = [...totals.values()]
  .map((t) => ({ ...t, leftCents: t.inCents - t.outCents }))
  .sort((a, b) => b.leftCents - a.leftCents || a.name.localeCompare(b.name));

const sum = (field) => fundraisers.reduce((total, f) => total + f[field], 0) / 100;

return {
  period: "2025-08-01 to today (2026-06-29)",
  currency: "USD",
  fundraisers: fundraisers.map((f) => ({
    fundraiser: f.name,
    cameIn: f.inCents / 100,
    cost: f.outCents / 100,
    leftOver: f.leftCents / 100,
    madeMoney: f.leftCents > 0,
  })),
  total: { cameIn: sum("inCents"), cost: sum("outCents"), leftOver: sum("leftCents") },
};
