async ({ year }) => {
  // Query the warehouse, pivot revenue by region and month, and compare it with the targets
  const run = async (sql, params = []) => {
    const { columns, rows } = await runQuery({ sql, params });
    return rows.map((row) => Object.fromEntries(row.map((value, i) => [columns[i].name, value])));
  };

  const [sales, targets] = await Promise.all([
    run("SELECT region, month, channel, revenue, units FROM sales WHERE year = $1", [year]),
    run("SELECT region, target FROM targets WHERE year = $1", [year]),
  ]);

  const months = [...new Set(sales.map((s) => s.month))].sort((a, b) => a - b);
  const pivot = {};
  for (const { region, month, revenue, units } of sales) {
    const row = (pivot[region] ??= { region, months: Object.fromEntries(months.map((m) => [m, 0])), revenue: 0, units: 0 });
    row.months[month] += revenue;
    row.revenue += revenue;
    row.units += units;
  }

  const targetByRegion = Object.fromEntries(targets.map((t) => [t.region, t.target]));
  const rows = Object.values(pivot).map((row) => {
    const values = Object.values(row.months);
    const best = months[values.indexOf(Math.max(...values))];
    const target = targetByRegion[row.region] ?? 0;
    return {
      region: row.region,
      revenue: Math.round(row.revenue),
      perUnit: +(row.revenue / row.units).toFixed(2),
      bestMonth: new Date(Date.UTC(year, best - 1, 1)).toISOString().slice(0, 7),
      growth: +((values.at(-1) / values[0] - 1) * 100).toFixed(1),
      ofTarget: target ? `${((row.revenue / target) * 100).toFixed(0)}%` : "n/a",
    };
  });
  rows.sort((a, b) => b.revenue - a.revenue);

  const width = (key) => Math.max(key.length, ...rows.map((r) => String(r[key]).length));
  const keys = Object.keys(rows[0]);
  const table = [keys, ...rows.map((r) => keys.map((k) => String(r[k])))].map((cells) => cells.map((c, i) => c.padEnd(width(keys[i]))).join("  ").trimEnd());
  return { table: table.join("\n"), missedTarget: rows.filter((r) => parseInt(r.ofTarget) < 100).map((r) => r.region) };
}
