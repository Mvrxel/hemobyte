const { rows } = await tools.getTrafficSources({ month: "2026-11" });

// Compares whole parts of an address or link name, so "ig" does not match "bigfish.com".
const brandOf = (source) => {
  const parts = source.includes(".") ? source.split(".") : source.split(/[^a-z0-9]+/);
  if (parts.includes("facebook") || parts.includes("fb")) return "Facebook";
  if (parts.includes("instagram") || parts.includes("ig")) return "Instagram";
  if (parts.some((part) => part.startsWith("google"))) return "Google";
  return null;
};

const groups = new Map();
for (const row of rows) {
  const source = row.source.trim().toLowerCase();
  const brand = brandOf(source);
  const key = brand ?? source;
  let group = groups.get(key);
  if (!group) {
    group = { source: brand ?? row.source.trim(), visits: 0, enquiries: 0, countedTogether: new Set() };
    groups.set(key, group);
  }
  group.visits += row.visits;
  group.enquiries += row.enquiries;
  if (brand) group.countedTogether.add(row.source);
}

const table = [...groups.values()]
  .sort((a, b) => b.visits - a.visits || b.enquiries - a.enquiries || a.source.localeCompare(b.source))
  .map(({ countedTogether, ...group }) =>
    countedTogether.size > 0 ? { ...group, countedTogether: [...countedTogether] } : group,
  );

return {
  month: "2026-11",
  table,
  total: {
    visits: table.reduce((sum, row) => sum + row.visits, 0),
    enquiries: table.reduce((sum, row) => sum + row.enquiries, 0),
  },
};
