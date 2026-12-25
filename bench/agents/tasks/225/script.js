const WEEK_BEFORE_START = "2026-10-26";
const LAST_WEEK_START = "2026-11-02";
const LAST_WEEK_END = "2026-11-08";

const hours = (minutes) => Math.round(minutes / 6) / 10;
const isWeekend = (date) => [0, 6].includes(new Date(`${date}T00:00:00Z`).getUTCDay());
const add = (map, key, minutes) => map.set(key, (map.get(key) ?? 0) + minutes);
const total = (rows) => rows.reduce((sum, row) => sum + row.minutes, 0);

const { children } = await tools.listChildren({});
const usage = await Promise.all(
  children.map(async (child) => {
    const { rows } = await tools.getUsage({ childId: child.id, from: WEEK_BEFORE_START, to: LAST_WEEK_END });
    return {
      child,
      lastWeek: rows.filter((row) => row.date >= LAST_WEEK_START),
      weekBefore: rows.filter((row) => row.date < LAST_WEEK_START),
    };
  }),
);

const appIds = [...new Set(usage.flatMap(({ lastWeek }) => lastWeek.map((row) => row.appId)))];
const { apps } = appIds.length > 0 ? await tools.getApps({ appIds }) : { apps: [] };
const appNames = new Map(apps.map((app) => [app.id, app.name]));

return {
  lastWeek: `${LAST_WEEK_START} to ${LAST_WEEK_END}`,
  weekBefore: `${WEEK_BEFORE_START} to 2026-11-01`,
  children: usage.map(({ child, lastWeek, weekBefore }) => {
    const byDay = new Map();
    const byApp = new Map();
    for (const row of lastWeek) {
      add(byDay, row.date, row.minutes);
      add(byApp, appNames.get(row.appId) ?? row.appId, row.minutes);
    }
    const topApp = [...byApp].sort((a, b) => b[1] - a[1])[0];
    const overLimit = [...byDay]
      .map(([date, minutes]) => ({
        date,
        minutes,
        limit: isWeekend(date) ? child.limits.weekendMinutes : child.limits.weekdayMinutes,
      }))
      .filter((day) => day.minutes > day.limit)
      .sort((a, b) => a.date.localeCompare(b.date));

    return {
      name: child.name,
      totalHours: hours(total(lastWeek)),
      weekBeforeHours: hours(total(weekBefore)),
      // Positive: more than the week before. Negative: less.
      changeHours: hours(total(lastWeek) - total(weekBefore)),
      mostUsedApp: topApp ? { name: topApp[0], hours: hours(topApp[1]) } : null,
      daysOverLimit: overLimit.length,
      overLimit,
    };
  }),
};
