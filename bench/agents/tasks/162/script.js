const FIRST_DAY = "2027-01-01";
const LAST_DAY = "2027-02-28";
const MIN_GAP_DAYS = 2; // a mailing up to and including two days away blocks a date
const DAY_MS = 24 * 60 * 60 * 1000;
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const toTime = (date) => Date.parse(`${date.slice(0, 10)}T00:00:00Z`);

async function readMailings(status) {
  const all = [];
  let page = 1;
  while (page) {
    const result = await tools.listMailings({ status, page });
    all.push(...result.mailings);
    page = result.nextPage;
  }
  return all;
}

const [scheduled, drafts, { holidays }] = await Promise.all([
  readMailings("scheduled"),
  readMailings("draft"),
  tools.getSchoolHolidays({ region: "central", schoolYear: "2026-2027" }),
]);
const planned = [...scheduled, ...drafts].filter((mailing) => mailing.sendAt !== null);

const freeDates = [];
const blockedDates = [];
for (let time = toTime(FIRST_DAY); time <= toTime(LAST_DAY); time += DAY_MS) {
  const weekday = new Date(time).getUTCDay();
  if (weekday !== 2 && weekday !== 4) continue;

  const date = new Date(time).toISOString().slice(0, 10);
  const label = `${WEEKDAYS[weekday]} ${date}`;
  const inHolidays = holidays.filter((h) => toTime(h.from) <= time && time <= toTime(h.to));
  const nearMailings = planned.filter((m) => Math.abs(toTime(m.sendAt) - time) / DAY_MS <= MIN_GAP_DAYS);

  if (inHolidays.length === 0 && nearMailings.length === 0) {
    freeDates.push(label);
  } else {
    blockedDates.push({
      date: label,
      holidays: inHolidays.map((h) => h.name),
      mailings: nearMailings.map((m) => `${m.subject} (${m.status}, ${m.sendAt.slice(0, 10)})`),
    });
  }
}

return {
  freeDates,
  blockedDates,
  holidays: holidays.filter((h) => toTime(h.to) >= toTime(FIRST_DAY) && toTime(h.from) <= toTime(LAST_DAY)),
  draftsWithoutDate: drafts.filter((mailing) => mailing.sendAt === null).map((mailing) => mailing.subject),
};
