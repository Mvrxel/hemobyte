const WORKING_DAYS = 20;

const [labels, bankHolidays] = await Promise.all([
  tools.listLabels({}),
  tools.getBankHolidays({ division: "england-and-wales" }),
]);

const isFoi = (text) => /freedom[\s-]+of[\s-]+information|\bFOIA?\b/i.test(text ?? "");
let foiLabels = labels.filter((label) => isFoi(label.name));
if (foiLabels.length === 0) foiLabels = labels.filter((label) => isFoi(label.description));
if (foiLabels.length === 0) {
  return { problem: "No label for freedom of information requests found", labels };
}

// "new" and "in_progress" are the ones without a final answer; withdrawn requests no longer need one.
const requests = new Map();
for (const label of foiLabels) {
  for (const status of ["new", "in_progress"]) {
    let page = 1;
    while (page !== null) {
      const result = await tools.listConversations({ label: label.name, status, page });
      for (const conversation of result.conversations) requests.set(conversation.id, conversation);
      page = result.nextPage;
    }
  }
}

// The day in the office's time zone, as YYYY-MM-DD
const londonFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/London",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
const londonDay = (date) => {
  const parts = Object.fromEntries(londonFormat.formatToParts(date).map((part) => [part.type, part.value]));
  return `${parts.year}-${parts.month}-${parts.day}`;
};

const holidays = new Set(bankHolidays.map((holiday) => holiday.date));
const nextDay = (day) => {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10);
};
const isWorkingDay = (day) => {
  const weekday = new Date(`${day}T00:00:00Z`).getUTCDay();
  return weekday !== 0 && weekday !== 6 && !holidays.has(day);
};

const dueDate = (receivedOn) => {
  let day = receivedOn;
  let counted = 0;
  while (counted < WORKING_DAYS) {
    day = nextDay(day);
    if (isWorkingDay(day)) counted++;
  }
  return day;
};

// Working days after `from`, up to and including `to`
const workingDaysBetween = (from, to) => {
  let count = 0;
  for (let day = from; day < to; ) {
    day = nextDay(day);
    if (isWorkingDay(day)) count++;
  }
  return count;
};

const today = londonDay(new Date("2026-04-21T08:00:00Z"));

const rows = [...requests.values()]
  .map((request) => {
    const receivedOn = londonDay(new Date(request.receivedAt));
    const dueOn = dueDate(receivedOn);
    const overdue = dueOn < today;
    return {
      dueOn,
      overdue,
      // 0 means due today
      workingDaysLeft: overdue ? null : workingDaysBetween(today, dueOn),
      workingDaysOverdue: overdue ? workingDaysBetween(dueOn, today) : null,
      subject: request.subject,
      requester: request.requesterName ?? request.requesterAddress,
      receivedOn,
      receivedAt: request.receivedAt,
      status: request.status,
      assignee: request.assignee,
      labels: request.labels,
    };
  })
  .sort((a, b) => a.dueOn.localeCompare(b.dueOn) || a.receivedAt.localeCompare(b.receivedAt));

return {
  today,
  labelsUsed: foiLabels,
  count: rows.length,
  overdueCount: rows.filter((row) => row.overdue).length,
  requests: rows,
};
