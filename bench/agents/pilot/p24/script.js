const SUBJECT = "porto offsite: are you in?";
const THURSDAY = "2026-02-19";
const CHANNEL = "offsite-porto";

const keyOf = (email) => email.trim().toLowerCase();

// One day of margin on both sides, because the search works with dates in UTC.
const sentMails = [];
let page = 1;
while (page) {
  const result = await tools.searchEmails({
    query: "Porto offsite",
    folder: "sent",
    sentFrom: "2026-02-18",
    sentTo: "2026-02-20",
    page,
  });
  sentMails.push(...result.emails);
  page = result.nextPage;
}

const sameSubject = sentMails.filter((m) => m.subject.trim().replace(/\s+/g, " ").toLowerCase() === SUBJECT);
const onThursday = sameSubject.filter((m) => m.sentAt.startsWith(THURSDAY));
const invitations = onThursday.length > 0 ? onThursday : sameSubject;
if (invitations.length === 0) {
  return {
    error: "Invitation mail not found",
    sentMailsAboutPorto: sentMails.map((m) => ({ subject: m.subject, sentAt: m.sentAt })),
  };
}

const since = invitations.map((m) => m.sentAt).sort()[0];
const ownAddresses = new Set(invitations.map((m) => keyOf(m.from.email)));

const invited = new Map();
for (const { address, inTo } of invitations.flatMap((m) => [
  ...m.to.map((address) => ({ address, inTo: true })),
  ...m.cc.map((address) => ({ address, inTo: false })),
])) {
  const key = keyOf(address.email);
  if (ownAddresses.has(key)) continue;
  const known = invited.get(key);
  invited.set(key, {
    email: address.email,
    name: known?.name || address.name,
    inTo: Boolean(known?.inTo) || inTo,
  });
}

async function listMessagesSinceInvitation() {
  const { channels } = await tools.listChannels({});
  const channel = channels.find((c) => c.name.toLowerCase() === CHANNEL);
  if (!channel) return null;
  const all = [];
  let cursor;
  do {
    const result = await tools.listChannelMessages({
      channelId: channel.id,
      since,
      ...(cursor ? { cursor } : {}),
    });
    all.push(...result.messages);
    cursor = result.nextCursor;
  } while (cursor);
  return all;
}

const threadIds = [...new Set(invitations.map((m) => m.threadId))];
const [threads, messages, { users }] = await Promise.all([
  Promise.all(threadIds.map((threadId) => tools.getEmailThread({ threadId }))),
  listMessagesSinceInvitation(),
  tools.listChatUsers({}),
]);

const answered = new Set();
for (const mail of threads.flatMap((t) => t.emails)) {
  if (mail.folder === "inbox" && !mail.automatic) answered.add(keyOf(mail.from.email));
}

const userById = new Map(users.map((u) => [u.id, u]));
for (const message of messages ?? []) {
  // Joining the channel is not an answer.
  if (message.type !== "message") continue;
  const email = userById.get(message.userId)?.email;
  if (email) answered.add(keyOf(email));
}

const fullNameByEmail = new Map(users.filter((u) => u.email).map((u) => [keyOf(u.email), u.fullName]));
const missing = [...invited]
  .filter(([key]) => !answered.has(key))
  .map(([key, person]) => ({
    name: person.name || fullNameByEmail.get(key) || person.email,
    inTo: person.inTo,
  }))
  .sort((a, b) => a.name.localeCompare(b.name));

return {
  invitationSentAt: since,
  invitedCount: invited.size,
  notAnswered: missing.map((p) => p.name),
  notAnsweredAndOnlyInCc: missing.filter((p) => !p.inTo).map((p) => p.name),
  ...(messages === null ? { warning: `Channel #${CHANNEL} not found, only mail answers were checked` } : {}),
};
