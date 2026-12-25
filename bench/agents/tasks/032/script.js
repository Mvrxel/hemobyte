const SHUT = new Set(["2026-04-03", "2026-04-06"]);
const ukDate = (time) =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/London", year: "numeric", month: "2-digit", day: "2-digit" })
    .format(new Date(time));
const today = ukDate("2026-04-09T08:30:00Z");

const nextDay = (day) => {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
};
const isWorkingDay = (day) => {
  const weekday = new Date(`${day}T00:00:00Z`).getUTCDay();
  return weekday !== 0 && weekday !== 6 && !SHUT.has(day);
};
const addWorkingDays = (day, count) => {
  let result = day;
  let left = count;
  while (left > 0) {
    result = nextDay(result);
    if (isWorkingDay(result)) left--;
  }
  return result;
};
const workingDaysAfter = (from, until) => {
  let count = 0;
  for (let day = nextDay(from); day <= until; day = nextDay(day)) {
    if (isWorkingDay(day)) count++;
  }
  return count;
};

const listAll = async (status) => {
  const first = await tools.listConversations({ status, page: 1 });
  const rest = await Promise.all(
    Array.from({ length: Math.max(0, first.totalPages - 1) }, (_, i) =>
      tools.listConversations({ status, page: i + 2 })
    )
  );
  return [first, ...rest].flatMap((r) => r.conversations);
};

// Closed and spam conversations need no answer.
const lists = await Promise.all([listAll("active"), listAll("pending")]);
const conversations = [...new Map(lists.flat().map((c) => [c.id, c])).values()];
const waiting = conversations.filter((c) => c.waitingSince !== null);

const overdue = waiting
  .map((c) => {
    const wroteOn = ukDate(c.waitingSince);
    return { c, wroteOn, dueOn: addWorkingDays(wroteOn, 2) };
  })
  .filter((x) => x.dueOn < today)
  .sort((a, b) => a.dueOn.localeCompare(b.dueOn) || new Date(a.c.waitingSince) - new Date(b.c.waitingSince))
  .map(({ c, wroteOn, dueOn }) => ({
    name: c.customer.name || c.customer.email,
    subject: c.subject,
    wroteOn,
    answerDueOn: dueOn,
    workingDaysOverdue: workingDaysAfter(dueOn, today),
    conversationNumber: c.number,
    assignee: c.assignee,
    // Only the two Easter closures were given, so Christmas and New Year are not taken into account.
    ...(wroteOn < "2026-01-02" ? { note: "Due date ignores any Christmas/New Year closure" } : {}),
  }));

return {
  today,
  waitingForAnswer: waiting.length,
  overdueCount: overdue.length,
  overdue,
};
