const MAX_DAYS = 90;
const WINDOW = 180;

const DAY_MS = 24 * 60 * 60 * 1000;
const toDay = (date) => Date.parse(`${date.slice(0, 10)}T00:00:00Z`) / DAY_MS;
const toDate = (day) => new Date(day * DAY_MS).toISOString().slice(0, 10);

const today = toDay("2026-03-23");
const start = toDay("2026-04-13");
const end = toDay("2026-06-05");

// Searched by last name, so that a middle name in the directory does not get in the way
const { employees } = await tools.searchEmployees({ query: "Raman" });
const found = employees.filter((employee) => /\bdevika\b/i.test(employee.name));
if (found.length !== 1) {
  return {
    problem: `Expected one Devika Raman, found ${found.length}`,
    candidates: (found.length > 0 ? found : employees).map(({ name, jobTitle, businessUnit, nationality, homeOffice }) => ({
      name,
      jobTitle,
      businessUnit,
      nationality,
      homeOffice,
    })),
  };
}
const employee = found[0];

const { stays } = await tools.getTravelHistory({ employeeId: employee.id });
const firstRelevantDay = start - (WINDOW - 1);
const schengenStays = stays.filter(
  (stay) => stay.schengen && (stay.exitDate === null || toDay(stay.exitDate) >= firstRelevantDay) && toDay(stay.entryDate) <= end
);
const openStays = schengenStays.filter((stay) => stay.exitDate === null);

// `openStaysEnd` is the last day that is assumed for a stay that is still going on.
function assess(openStaysEnd) {
  // A set of days, because the day of a move from one country to the next is in both records
  const otherDays = new Set();
  for (const stay of schengenStays) {
    const from = Math.max(toDay(stay.entryDate), firstRelevantDay);
    const to = Math.min(stay.exitDate === null ? openStaysEnd : toDay(stay.exitDate), end);
    for (let day = from; day <= to; day++) otherDays.add(day);
  }

  // Days in the 180-day period that ends on `day`, if she arrives on `arrival` and is still there on `day`
  const daysUsed = (arrival, day) => {
    let count = 0;
    for (let d = day - (WINDOW - 1); d <= day; d++) {
      if (d >= arrival || otherDays.has(d)) count++;
    }
    return count;
  };

  let lastDay = start - 1;
  while (lastDay < end && daysUsed(start, lastDay + 1) <= MAX_DAYS) lastDay++;

  const result = {
    canStayWholeTime: lastDay === end,
    lastPossibleDay: lastDay >= start ? toDate(lastDay) : null,
    daysPossible: lastDay - start + 1,
    daysPlanned: end - start + 1,
    schengenDaysBeforeArrivalIn180DaysToArrival: daysUsed(start, start) - 1,
  };
  if (lastDay >= start) {
    result.daysUsedOnLastPossibleDay = daysUsed(start, lastDay);
    result.periodCheckedOnLastPossibleDay = `${toDate(lastDay - (WINDOW - 1))} to ${toDate(lastDay)}`;
  } else {
    let arrival = start + 1;
    while (daysUsed(arrival, arrival) > MAX_DAYS) arrival++;
    result.earliestPossibleArrival = toDate(arrival);
  }
  return result;
}

return {
  employee: { name: employee.name, nationality: employee.nationality, homeOffice: employee.homeOffice },
  ...(openStays.length === 0
    ? { result: assess(today) }
    : {
        note: "She is in the Schengen area at the moment according to the records, so the result depends on when she leaves",
        resultIfSheLeavesToday: assess(today),
        resultIfSheStaysUntilTheAssignment: assess(start - 1),
      }),
  schengenStaysConsidered: schengenStays.map(({ country, entryDate, exitDate, reason, source }) => ({
    country,
    entryDate,
    exitDate,
    reason,
    source,
  })),
};
