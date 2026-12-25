const FROM = "2026-01-01";
const TO = "2026-02-28";
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const conversations = [];
let page = 1;
while (page) {
  const result = await tools.listConversations({ startedFrom: FROM, startedTo: TO, page });
  conversations.push(...result.conversations);
  page = result.nextPage;
}

// startedAt is the shop's local time, so its date part is the local day.
const weekdayOf = (date) => new Date(`${date}T00:00:00Z`).getUTCDay();

const chats = Array(7).fill(0);
const counted = conversations.filter((c) => c.startedBy === "customer" && c.status !== "spam");
for (const conversation of counted) {
  chats[weekdayOf(conversation.startedAt.slice(0, 10))]++;
}

// How often each weekday occurs in the period, because they are not all equally frequent.
const occurrences = Array(7).fill(0);
const DAY_MS = 24 * 60 * 60 * 1000;
for (let t = Date.parse(`${FROM}T00:00:00Z`); t <= Date.parse(`${TO}T00:00:00Z`); t += DAY_MS) {
  occurrences[new Date(t).getUTCDay()]++;
}

const days = [1, 2, 3, 4, 5, 6].map((d) => ({
  day: WEEKDAYS[d],
  newChats: chats[d],
  timesInPeriod: occurrences[d],
  average: chats[d] / occurrences[d],
}));
const fewest = Math.min(...days.map((d) => d.newChats));
const lowestAverage = Math.min(...days.map((d) => d.average));

return {
  period: { from: FROM, to: TO },
  quietestByTotal: days.filter((d) => d.newChats === fewest).map((d) => d.day),
  quietestByAverage: days.filter((d) => d.average === lowestAverage).map((d) => d.day),
  days: days.map((d) => ({ ...d, average: Number(d.average.toFixed(2)) })),
  sundayNotCompared: chats[0],
  totalCounted: counted.length,
  leftOut: {
    spam: conversations.filter((c) => c.status === "spam").length,
    startedByShop: conversations.filter((c) => c.status !== "spam" && c.startedBy === "shop").length,
  },
};
