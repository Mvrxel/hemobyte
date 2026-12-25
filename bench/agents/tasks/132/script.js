const today = "2026-10-14";
const dayMs = 86400000;
const addDays = (day, count) => new Date(Date.parse(day) + count * dayMs).toISOString().slice(0, 10);
const weekday = (day) =>
  ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][new Date(day).getUTCDay()];

const { pages } = await tools.listPages({});
const words = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const isTreesPage = (text) => /^(our |the )?(christmas|xmas) trees?$/.test(words(text));
const mentionsTrees = (page) => /(christmas|xmas) ?trees?/.test(words(`${page.title} ${page.path}`));

const exact = pages.filter((page) => isTreesPage(page.title) || isTreesPage(page.path.split("/").filter(Boolean).pop() ?? ""));
const candidates = exact.length > 0 ? exact : pages.filter(mentionsTrees);
if (candidates.length === 0) {
  return { problem: "No page about Christmas trees found.", pages: pages.map(({ path, title, status }) => ({ path, title, status })) };
}

const results = await Promise.all(
  candidates.map(async (page) => {
    const seasons = await Promise.all(
      [2023, 2024, 2025].map(async (year) => {
        // From 1 September to Christmas Eve, in two parts because one request covers at most 100 days.
        const parts = await Promise.all([
          tools.getPageVisits({ path: page.path, from: `${year}-09-01`, to: `${year}-10-31` }),
          tools.getPageVisits({ path: page.path, from: `${year}-11-01`, to: `${year}-12-24` }),
        ]);
        const days = parts.flatMap((part) => part.days);
        const busyDays = days.filter((day) => day.visits > 200);
        const first = busyDays[0];
        if (!first) {
          return { year, firstDayOver200: null, daysWithData: days.length, mostVisitsInADay: Math.max(0, ...days.map((day) => day.visits)) };
        }
        return {
          year,
          firstDayOver200: first.date,
          weekday: weekday(first.date),
          visits: first.visits,
          daysBeforeChristmasEve: Math.round((Date.parse(`${year}-12-24`) - Date.parse(first.date)) / dayMs),
          // Shows whether the first day was a one-off or the start of the rush.
          nextDaysOver200: busyDays.slice(1, 4).map((day) => day.date),
        };
      })
    );

    const found = seasons.filter((season) => season.firstDayOver200);
    if (found.length === 0) return { page, seasons, adsStart: null };
    const earliest = found.reduce((best, season) => (season.daysBeforeChristmasEve > best.daysBeforeChristmasEve ? season : best));
    const sameDayThisYear = addDays("2026-12-24", -earliest.daysBeforeChristmasEve);
    const adsStart = addDays(sameDayThisYear, -7);
    return {
      page,
      seasons,
      earliestSeason: earliest.year,
      sameDayThisYear,
      adsStart,
      adsStartWeekday: weekday(adsStart),
      adsStartHasPassed: adsStart < today,
    };
  })
);

return {
  results,
  otherPagesAboutTrees: pages.filter((page) => mentionsTrees(page) && !candidates.includes(page)).map(({ path, title }) => ({ path, title })),
};
