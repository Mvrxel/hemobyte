const TODAY = "2026-04-14";
const PROGRAMME = "Harbour Greenway";
const WORKING_DAYS = 15;
const HOLIDAY_YEARS = [2025, 2026, 2027]; // the years the holiday list is available for

const { contracts: found } = await tools.listContracts({ programme: PROGRAMME, status: "in_tender" });

// The search also finds programmes that only contain the name, so prefer the exact one.
const inTender = found.filter((c) => c.status === "in_tender");
const exact = inTender.filter((c) => c.programme.trim().toLowerCase() === PROGRAMME.toLowerCase());
const contracts = exact.length ? exact : inTender;

const addDays = (day, n) => {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
const yearOf = (day) => Number(day.slice(0, 4));
const weekdayOf = (day) =>
  ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][
    new Date(`${day}T00:00:00Z`).getUTCDay()
  ];

// Counting back from a start in January reaches into the year before.
const neededYears = new Set(contracts.flatMap((c) => [yearOf(c.startDate), yearOf(addDays(c.startDate, -60))]));
const lists = await Promise.all(
  HOLIDAY_YEARS.filter((year) => neededYears.has(year)).map((year) => tools.listPublicHolidays({ year }))
);
const holidays = new Map(lists.flatMap((l) => l.holidays).map((h) => [h.date, h.name]));

const results = contracts
  .map((c) => {
    let day = c.startDate;
    let counted = 0;
    let holidaysKnown = true;
    const holidaysSkipped = [];
    while (counted < WORKING_DAYS) {
      day = addDays(day, -1);
      if (!HOLIDAY_YEARS.includes(yearOf(day))) holidaysKnown = false;
      if (["Saturday", "Sunday"].includes(weekdayOf(day))) continue;
      if (holidays.has(day)) {
        holidaysSkipped.push(`${day} ${holidays.get(day)}`);
        continue;
      }
      counted++;
    }
    return {
      id: c.id,
      title: c.title,
      programme: c.programme,
      buyer: c.buyer,
      startDate: c.startDate,
      startWeekday: weekdayOf(c.startDate),
      lastDayToHandIn: day,
      lastDayWeekday: weekdayOf(day),
      alreadyGone: day < TODAY,
      isToday: day === TODAY,
      holidaysSkipped,
      ...(holidaysKnown
        ? {}
        : { warning: "No public holiday list for part of this period, so the real day may be earlier." }),
    };
  })
  .sort(
    (a, b) =>
      a.lastDayToHandIn.localeCompare(b.lastDayToHandIn) ||
      a.startDate.localeCompare(b.startDate) ||
      a.id.localeCompare(b.id)
  );

return {
  count: results.length,
  alreadyGoneCount: results.filter((r) => r.alreadyGone).length,
  contracts: results,
  leftOutFromSimilarProgrammes: inTender
    .filter((c) => !contracts.includes(c))
    .map((c) => ({ id: c.id, title: c.title, programme: c.programme })),
};
