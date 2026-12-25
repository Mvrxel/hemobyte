const months = ["2026-09", "2026-10", "2026-11"];
const weekdays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const reports = await Promise.all(months.map((month) => tools.getMonthReport({ month })));
const days = reports.flatMap((report) => report.days);

const stats = weekdays.map((weekday) => ({ weekday, sum: 0, openDays: 0, closedDays: 0 }));
for (const day of days) {
  const stat = stats[new Date(`${day.date}T00:00:00Z`).getUTCDay()];
  if (day.closed) {
    stat.closedDays += 1;
  } else {
    stat.sum += day.takings;
    stat.openDays += 1;
  }
}

const averages = stats
  .filter((stat) => stat.openDays > 0)
  .sort((a, b) => b.sum / b.openDays - a.sum / a.openDays)
  .map((stat) => ({
    weekday: stat.weekday,
    averageTakings: Math.round(stat.sum / stat.openDays),
    openDaysCounted: stat.openDays,
    closedDaysLeftOut: stat.closedDays,
  }));

return {
  currency: "CAD",
  basis: "Takings including sales tax, after refunds, without card tips; closed days left out",
  period: "2026-09-01 to 2026-11-30",
  bestDayFirst: averages,
  weekdaysNeverOpen: stats.filter((stat) => stat.openDays === 0).map((stat) => stat.weekday),
  openDaysWithZeroTakings: days.filter((day) => !day.closed && day.takings === 0).map((day) => day.date),
};
