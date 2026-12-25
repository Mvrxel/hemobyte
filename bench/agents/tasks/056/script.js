// Last week: Monday 8 June to Sunday 14 June 2026
const from = "2026-06-08";
const to = "2026-06-14";

const parcels = await tools.listReceivedParcels({ from, to });

const counts = new Map();
for (const parcel of parcels) {
  const department = parcel.department?.trim() || "Unassigned";
  counts.set(department, (counts.get(department) ?? 0) + 1);
}

return {
  from,
  to,
  total: parcels.length,
  departments: [...counts]
    .map(([department, count]) => ({ department, parcels: count }))
    .sort((a, b) => b.parcels - a.parcels || a.department.localeCompare(b.department)),
};
