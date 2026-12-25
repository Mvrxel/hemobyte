const { departures } = await tools.listDepartures({ from: "2025-01-01", to: "2025-12-31" });

const leavers = departures.filter((d) => d.reason !== "group_transfer");

const counts = new Map();
for (const d of leavers) {
  const reason = d.reason ?? "no reason entered";
  counts.set(reason, (counts.get(reason) ?? 0) + 1);
}

// The last day still counts as employment, so someone hired on 1 March who
// left on the last day of February was here for a full year.
const stayedLessThanAYear = (d) => {
  const [hireYear, hireMonth, hireDay] = d.hiredOn.split("-").map(Number);
  const [lastYear, lastMonth, lastDay] = d.lastDay.split("-").map(Number);
  const firstDayGone = Date.UTC(lastYear, lastMonth - 1, lastDay + 1);
  const firstAnniversary = Date.UTC(hireYear + 1, hireMonth - 1, hireDay);
  return firstDayGone < firstAnniversary;
};

return {
  year: 2025,
  totalLeft: leavers.length,
  byReason: [...counts]
    .map(([reason, count]) => ({ reason, count }))
    .sort((a, b) => b.count - a.count || a.reason.localeCompare(b.reason)),
  leftWithinFirstYear: leavers.filter(stayedLessThanAYear).length,
  groupTransfersNotCounted: departures.length - leavers.length,
};
