const conversations = [];
let cursor;
do {
  const input = { receivedFrom: "2026-02-01", receivedTo: "2026-02-28" };
  if (cursor) input.cursor = cursor;
  const page = await tools.listMailConversations(input);
  conversations.push(...page.conversations);
  cursor = page.nextCursor;
} while (cursor);

const { teammates } = await tools.listTeammates({});

const median = (values) => {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
};

// Hours until the first answer, by the person who wrote that answer
const hoursByPerson = new Map();
for (const c of conversations) {
  if (!c.firstReplyAt) continue;
  const hours = (Date.parse(c.firstReplyAt) - Date.parse(c.receivedAt)) / 3600000;
  if (!hoursByPerson.has(c.firstReplyById)) hoursByPerson.set(c.firstReplyById, []);
  hoursByPerson.get(c.firstReplyById).push(hours);
}

const summarise = (name, hours) => ({
  name,
  firstAnswers: hours.length,
  medianHours: hours.length > 0 ? median(hours) : null,
});
const team = teammates
  .filter((t) => t.active)
  .map((t) => summarise(t.name, hoursByPerson.get(t.id) ?? []))
  .sort((a, b) => (a.medianHours ?? Infinity) === (b.medianHours ?? Infinity)
    ? b.firstAnswers - a.firstAnswers || a.name.localeCompare(b.name)
    : (a.medianHours ?? Infinity) - (b.medianHours ?? Infinity));

// Answers by people who are no longer in the team are not in the post, but are reported back
const activeIds = new Set(teammates.filter((t) => t.active).map((t) => t.id));
const notInPost = [...hoursByPerson]
  .filter(([id]) => !activeIds.has(id))
  .map(([id, hours]) => summarise(teammates.find((t) => t.id === id)?.name ?? "unknown person", hours));

const unanswered = conversations.filter((c) => !c.firstReplyAt && c.status !== "spam");

const mails = (n) => `${n} ${n === 1 ? "mail" : "mails"}`;
const lines = team.map((p) => p.firstAnswers > 0
  ? `• ${p.name}: ${mails(p.firstAnswers)}, ${p.medianHours.toFixed(1)} hours`
  : `• ${p.name}: 0 mails`);

const text = [
  "Support mailbox in February 2026",
  "",
  "Mails we were the first to answer, and the median time until that first answer:",
  ...lines,
  "",
  `Mails from February that still have no answer: ${unanswered.length} (not counting spam)`,
].join("\n");

const { messageId } = await tools.postMessage({ channel: "#team", text });

return {
  postedIn: "#team",
  messageId,
  text,
  conversationsInFebruary: conversations.length,
  unansweredByStatus: {
    open: unanswered.filter((c) => c.status === "open").length,
    closed: unanswered.filter((c) => c.status === "closed").length,
  },
  answeredMailsMarkedAsSpamThatWereCounted: conversations.filter((c) => c.firstReplyAt && c.status === "spam").length,
  firstAnswersByPeopleNotInThePost: notInPost,
};
