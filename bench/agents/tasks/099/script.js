const now = Date.parse("2026-05-20T08:30:00Z");

async function listAllSubscribers() {
  const first = await tools.listSubscribers({ page: 1 });
  const otherPages = Array.from({ length: Math.max(0, first.totalPages - 1) }, (_, i) => i + 2);
  const others = await Promise.all(otherPages.map((page) => tools.listSubscribers({ page })));
  return [first, ...others].flatMap((result) => result.subscribers);
}

async function listAllUsers() {
  const users = [];
  let cursor;
  do {
    const result = await tools.listUsers(cursor ? { cursor } : {});
    users.push(...result.users);
    cursor = result.nextCursor;
  } while (cursor);
  return users;
}

async function listAllMemberIds(channelId) {
  const ids = [];
  let cursor;
  do {
    const result = await tools.listChannelMembers(cursor ? { channelId, cursor } : { channelId });
    ids.push(...result.userIds);
    cursor = result.nextCursor;
  } while (cursor);
  return new Set(ids);
}

const { channels } = await tools.listChannels({});
const channel = channels.find((c) => c.name.trim().replace(/^#/, "").toLowerCase() === "supporters");
if (!channel) {
  return { error: "There is no channel called supporters", channels: channels.map((c) => c.name) };
}

const [subscribers, users, memberIds] = await Promise.all([listAllSubscribers(), listAllUsers(), listAllMemberIds(channel.id)]);

const normalizeEmail = (email) => email.trim().toLowerCase();
const normalizeName = (name) =>
  (name ?? "")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();

// The paid time counts, not the plan or the cancellation. A date without a time is paid to the end of that day.
const paidUntilMs = (subscriber) => {
  if (!subscriber.paidUntil) return null;
  return Date.parse(subscriber.paidUntil.length === 10 ? `${subscriber.paidUntil}T23:59:59Z` : subscriber.paidUntil);
};
const isPaying = (subscriber) => {
  const until = paidUntilMs(subscriber);
  return until !== null && until > now;
};

// One entry per email address. If an address is there more than once, the one that is paid for longest counts.
const subscriberByEmail = new Map();
for (const subscriber of subscribers) {
  const email = normalizeEmail(subscriber.email);
  const known = subscriberByEmail.get(email);
  if (!known || (paidUntilMs(subscriber) ?? -Infinity) > (paidUntilMs(known) ?? -Infinity)) {
    subscriberByEmail.set(email, subscriber);
  }
}

const people = users.filter((user) => !user.isBot);
const usersByEmail = new Map();
for (const user of people) {
  if (!user.email) continue;
  const email = normalizeEmail(user.email);
  usersByEmail.set(email, [...(usersByEmail.get(email) ?? []), user]);
}

const isAllowedName = (name) => /^jess(ica|ie)?\b.*\bokoro$/.test(name) || /^helen\b.*\bmarsh$/.test(name);
const isAllowed = (user) => {
  const subscriber = user.email ? subscriberByEmail.get(normalizeEmail(user.email)) : undefined;
  return [user.realName, user.displayName, subscriber?.name].some((name) => isAllowedName(normalizeName(name)));
};

// ---- Paid, but not in the channel ----

const paidButNotInChannel = [];
for (const [email, subscriber] of subscriberByEmail) {
  if (!isPaying(subscriber)) continue;
  const accounts = usersByEmail.get(email) ?? [];
  const activeAccounts = accounts.filter((user) => !user.deactivated);
  if (activeAccounts.some((user) => memberIds.has(user.id))) continue;
  const account = activeAccounts[0] ?? accounts[0];
  paidButNotInChannel.push({
    name: subscriber.name ?? account?.realName ?? account?.displayName ?? null,
    email: subscriber.email,
    plan: subscriber.plan,
    paidUntil: subscriber.paidUntil,
    cancelledAt: subscriber.cancelledAt,
    chatAccount: activeAccounts.length > 0 ? "yes" : accounts.length > 0 ? "closed" : "none",
    chatDisplayName: account?.displayName ?? null,
  });
}

// ---- In the channel, but not paid ----

const inChannelWithoutPaid = [];
const allowedInChannel = [];
const closedAccountsInChannel = [];
for (const user of people) {
  if (!memberIds.has(user.id)) continue;
  const name = user.realName ?? user.displayName;
  if (isAllowed(user)) {
    allowedInChannel.push({ name, email: user.email, role: user.role });
    continue;
  }
  const subscriber = user.email ? subscriberByEmail.get(normalizeEmail(user.email)) : undefined;
  if (subscriber && isPaying(subscriber)) continue;
  if (user.deactivated) {
    closedAccountsInChannel.push({ name, email: user.email });
    continue;
  }
  let reason = "no subscription with this email address";
  if (subscriber) reason = subscriber.paidUntil ? `paid time ended ${subscriber.paidUntil}` : "free subscriber, has never paid";
  inChannelWithoutPaid.push({
    name,
    displayName: user.displayName,
    email: user.email,
    reason,
    plan: subscriber?.plan ?? null,
    cancelledAt: subscriber?.cancelledAt ?? null,
  });
}

// The same name in both lists probably means one person with two email addresses.
const possiblySamePerson = [];
for (const missing of paidButNotInChannel) {
  const name = normalizeName(missing.name);
  if (!name) continue;
  for (const extra of inChannelWithoutPaid) {
    if (normalizeName(extra.name) === name || normalizeName(extra.displayName) === name) {
      possiblySamePerson.push({ name: missing.name, paysWith: missing.email, inChannelWith: extra.email });
    }
  }
}

const byName = (a, b) => (a.name ?? a.email ?? "").localeCompare(b.name ?? b.email ?? "");
const userIds = new Set(users.map((user) => user.id));

return {
  paidButNotInChannel: paidButNotInChannel.sort(byName),
  inChannelWithoutPaid: inChannelWithoutPaid.sort(byName),
  possiblySamePerson,
  allowedInChannel,
  closedAccountsInChannel,
  botsInChannel: users.filter((user) => user.isBot && memberIds.has(user.id)).map((user) => user.displayName),
  unknownMemberIds: [...memberIds].filter((id) => !userIds.has(id)),
  counts: {
    payingSubscribers: [...subscriberByEmail.values()].filter(isPaying).length,
    channelMembers: memberIds.size,
  },
};
