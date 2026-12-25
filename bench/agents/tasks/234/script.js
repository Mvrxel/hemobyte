const me = await tools.getMe({});

// Offset of the user's time zone from UTC at a given moment, in milliseconds.
const partsFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: me.timeZone,
  hourCycle: "h23",
  year: "numeric",
  month: "numeric",
  day: "numeric",
  hour: "numeric",
  minute: "numeric",
  second: "numeric",
});
function offsetAt(time) {
  const p = {};
  for (const { type, value } of partsFormat.formatToParts(new Date(time))) p[type] = Number(value);
  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - time;
}
function localMidnight(date) {
  const asUtc = Date.parse(date);
  const guess = asUtc - offsetAt(asUtc);
  return new Date(asUtc - offsetAt(guess)).toISOString();
}

// Tuesday 17 and Wednesday 18 November, in the user's time zone.
const search = {
  mentions: me.id,
  sentFrom: localMidnight("2026-11-17"),
  sentBefore: localMidnight("2026-11-19"),
};
const mentions = [];
let page = 1;
while (page !== null) {
  const result = await tools.searchMessages({ ...search, page });
  mentions.push(...result.messages);
  page = result.nextPage;
}

const withoutReaction = mentions.filter(
  (m) => m.author.id !== me.id && !m.reactions.some((r) => r.userIds.includes(me.id))
);

const threadIds = [...new Set(withoutReaction.map((m) => m.threadId))];
const threads = new Map(
  await Promise.all(threadIds.map(async (threadId) => [threadId, await tools.getThread({ threadId })]))
);

const unanswered = withoutReaction
  .filter(
    (m) =>
      !threads
        .get(m.threadId)
        .some((reply) => reply.author.id === me.id && Date.parse(reply.sentAt) > Date.parse(m.sentAt))
  )
  .sort((a, b) => Date.parse(a.sentAt) - Date.parse(b.sentAt));

const displayFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: me.timeZone,
  weekday: "short",
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

return {
  mentionsInTotal: mentions.length,
  unanswered: unanswered.map((m) => ({
    channel: m.channelName,
    author: m.author.displayName,
    sentAtLocal: displayFormat.format(new Date(m.sentAt)),
    text: m.text,
    link: m.link,
  })),
};
