const now = Date.parse("2026-02-18T14:40:00Z");
const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const LIMIT = 4 * HOUR;

const { timeZone, week, holidays } = await tools.getBusinessHours({});
const closedDays = new Set(holidays.map((h) => h.date));

const formatter = new Intl.DateTimeFormat("en-US", {
  timeZone,
  hourCycle: "h23",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});
// Difference between the help desk's local time and UTC at a moment, in milliseconds.
const offsetAt = (ms) => {
  const p = Object.fromEntries(formatter.formatToParts(ms).map(({ type, value }) => [type, Number(value)]));
  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(ms / 1000) * 1000;
};
const toUtc = (day, time) => {
  const [h, m] = time.split(":").map(Number);
  const wall = Date.parse(`${day}T00:00:00Z`) + h * HOUR + m * MINUTE;
  return wall - offsetAt(wall - offsetAt(wall));
};
const localTime = (ms) => new Date(ms + offsetAt(ms)).toISOString().slice(0, 16).replace("T", " ");
const localDay = (ms) => localTime(ms).slice(0, 10);
const addDays = (day, n) => new Date(Date.parse(`${day}T00:00:00Z`) + n * DAY).toISOString().slice(0, 10);
const dayIndex = (day) => new Date(`${day}T00:00:00Z`).getUTCDay();
const dayNames = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

const workingTime = (from, to) => {
  let sum = 0;
  const lastDay = localDay(to);
  for (let day = localDay(from); day <= lastDay; day = addDays(day, 1)) {
    if (closedDays.has(day)) continue;
    for (const slot of week.filter((w) => w.day === dayNames[dayIndex(day)])) {
      sum += Math.max(0, Math.min(to, toUtc(day, slot.close)) - Math.max(from, toUtc(day, slot.open)));
    }
  }
  return sum;
};

// Last week from Monday to Sunday, in the help desk's own time zone.
const today = localDay(now);
const thisMonday = addDays(today, -((dayIndex(today) + 6) % 7));
const lastMonday = addDays(thisMonday, -7);
const timestamp = (ms) => new Date(ms).toISOString().replace(/\.\d+Z$/, "Z");
const createdFrom = timestamp(toUtc(lastMonday, "00:00"));
const createdTo = timestamp(toUtc(thisMonday, "00:00"));

const tickets = [];
let page = 1;
while (page) {
  const result = await tools.listTickets({ createdFrom, createdTo, page });
  tickets.push(...result.tickets);
  page = result.nextPage;
}

const describe = (t) => ({
  id: t.id,
  subject: t.subject,
  customer: `${t.requester.name}, ${t.requester.company}`,
  agent: t.assignee?.name ?? "not assigned",
  status: t.status,
  received: localTime(Date.parse(t.createdAt)),
});

// A solved ticket without a reply is not waiting for one any more, so there is nothing to count up to.
const closedWithoutReply = tickets.filter((t) => !t.firstReplyAt && t.status === "solved");

const missed = tickets
  .filter((t) => t.firstReplyAt || t.status !== "solved")
  .map((t) => ({
    ticket: t,
    time: workingTime(Date.parse(t.createdAt), t.firstReplyAt ? Date.parse(t.firstReplyAt) : now),
  }))
  .filter(({ time }) => time > LIMIT)
  .sort((a, b) => b.time - a.time)
  .map(({ ticket, time }) => ({
    ...describe(ticket),
    firstReply: ticket.firstReplyAt ? localTime(Date.parse(ticket.firstReplyAt)) : null,
    stillWaiting: !ticket.firstReplyAt,
    workingHours: Math.round((time / HOUR) * 100) / 100,
  }));

return {
  week: `${lastMonday} to ${addDays(thisMonday, -1)}`,
  timeZone,
  ticketsReceived: tickets.length,
  missedCount: missed.length,
  missed,
  closedWithoutReply: closedWithoutReply.map(describe),
};
