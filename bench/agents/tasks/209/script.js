const today = "2026-12-17";
const backOn = "2027-01-05";
const workingDays = 20;

const requests = [];
let page = 1;
while (page !== null) {
  const result = await tools.listRequests({ status: "open", page });
  requests.push(...result.requests);
  page = result.nextPage;
}

// The clock runs from the requester's reply if we had to ask for clarification.
const clockStart = (r) => r.clarificationReceivedOn ?? r.receivedOn;

// A period of 20 working days can run into the next calendar year.
const startYears = requests.map((r) => Number(clockStart(r).slice(0, 4)));
const years = [...new Set(startYears.flatMap((year) => [year, year + 1]))];
const holidayLists = await Promise.all(years.map((year) => tools.listBankHolidays({ year })));
const bankHolidays = new Set(holidayLists.flatMap((l) => l.holidays).map((h) => h.date));

const isWorkingDay = (date) => {
  const weekday = date.getUTCDay();
  return weekday !== 0 && weekday !== 6 && !bankHolidays.has(date.toISOString().slice(0, 10));
};

const lastDayFor = (start) => {
  const date = new Date(`${start}T00:00:00Z`);
  let counted = 0;
  while (counted < workingDays) {
    date.setUTCDate(date.getUTCDate() + 1);
    if (isWorkingDay(date)) counted += 1;
  }
  return date.toISOString().slice(0, 10);
};

const weekdays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const due = requests
  .map((r) => ({ request: r, lastDay: lastDayFor(clockStart(r)) }))
  .filter(({ lastDay }) => lastDay < backOn)
  .sort(
    (a, b) =>
      a.lastDay.localeCompare(b.lastDay) || a.request.reference.localeCompare(b.request.reference)
  )
  .map(({ request, lastDay }) => ({
    reference: request.reference,
    subject: request.subject,
    requester: request.requester,
    department: request.department,
    assignedTo: request.assignedTo,
    lastDay,
    weekday: weekdays[new Date(`${lastDay}T00:00:00Z`).getUTCDay()],
    alreadyOverdue: lastDay < today,
    receivedOn: request.receivedOn,
    clarificationReceivedOn: request.clarificationReceivedOn,
  }));

return { openRequests: requests.length, dueBeforeBackCount: due.length, dueBeforeBack: due };
