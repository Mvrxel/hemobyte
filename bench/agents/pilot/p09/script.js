const monthStart = Date.parse("2026-02-01T00:00:00Z");
const monthEnd = Date.parse("2026-03-01T00:00:00Z");

const channels = await tools.listChannels({});
const sameName = channels.filter((c) => c.name.toLowerCase() === "kudos");
const channel = sameName.find((c) => !c.archived) ?? sameName[0];
if (!channel) {
  return {
    problem: "There is no #kudos channel",
    similar: channels.filter((c) => /kudo|thank|praise/i.test(c.name)).map((c) => c.name),
  };
}

const messages = [];
let cursor;
do {
  const result = await tools.listMessages({
    channelId: channel.id,
    // One second early, so that a message at midnight sharp is not lost. The filter below sets the exact limits.
    after: "2026-01-31T23:59:59Z",
    before: "2026-03-01T00:00:00Z",
    ...(cursor ? { cursor } : {}),
  });
  messages.push(...result.messages);
  cursor = result.nextCursor;
} while (cursor);

const counts = new Map();
let selfTags = 0;
const inFebruary = messages.filter((m) => {
  const sent = Date.parse(m.sentAt);
  return sent >= monthStart && sent < monthEnd;
});
for (const message of inFebruary) {
  for (const userId of message.mentions) {
    if (userId === message.authorId) selfTags++;
    else counts.set(userId, (counts.get(userId) ?? 0) + 1);
  }
}

const ranking = [...counts].sort((a, b) => b[1] - a[1]);
// Everybody who is level with number five stays in the list.
const lowest = ranking[Math.min(5, ranking.length) - 1]?.[1] ?? 0;
const top = await Promise.all(
  ranking
    .filter(([, count]) => count >= lowest)
    .map(async ([userId, count]) => {
      const user = await tools.getUser({ userId });
      return {
        rank: 1 + ranking.filter(([, other]) => other > count).length,
        name: user.fullName,
        jobTitle: user.jobTitle,
        thankYous: count,
        accountActive: user.active,
      };
    }),
);

return {
  channel: channel.name,
  messagesInFebruary: inFebruary.length,
  selfTagsNotCounted: selfTags,
  tieForFifthPlace: top.length > 5,
  top,
};
