const DAY = "2026-02-02";
const norm = (address) => address.trim().toLowerCase();

const searchAll = async (input) => {
  const mails = [];
  let page = 1;
  while (page !== null) {
    const result = await tools.searchMail({ ...input, page });
    mails.push(...result.mails);
    page = result.nextPage;
  }
  return mails;
};

// 1. Find the mail (or the mails, if each contact got their own) from 2 February.
const sentThatDay = async (query) => {
  const mails = await searchAll({ folder: "sent", query, sentFrom: DAY, sentTo: "2026-02-03" });
  return mails.filter((m) => m.sentAt.startsWith(DAY));
};
let candidates = await sentThatDay("data protection training");
if (candidates.length === 0) candidates = await sentThatDay("data protection");
if (candidates.length === 0) {
  return { problem: "No sent mail about data protection found on 2 February 2026" };
}

const me = new Set(candidates.map((m) => norm(m.from.address)));
const REPLY_PREFIX = /^\s*((re|fw|fwd)\s*:\s*)+/i;
const originals = candidates.filter((m) => !REPLY_PREFIX.test(m.subject));
const pool = originals.length > 0 ? originals : candidates;

const recipientsOf = (mail) => {
  const others = (list) => list.filter((a) => !me.has(norm(a.address)));
  const to = others(mail.to);
  return to.length > 0 ? to : others(mail.cc);
};

const bySubject = new Map();
for (const mail of pool) {
  const key = mail.subject.replace(REPLY_PREFIX, "").trim().toLowerCase();
  if (!bySubject.has(key)) bySubject.set(key, { mails: [], recipients: new Set() });
  const group = bySubject.get(key);
  group.mails.push(mail);
  recipientsOf(mail).forEach((a) => group.recipients.add(norm(a.address)));
}
const biggest = [...bySubject.values()].sort((a, b) => b.recipients.size - a.recipients.size)[0];
// Every mail with a subject and recipient of its own: then all of them belong to the request.
const requests = biggest.recipients.size > 2 ? biggest.mails : pool;
const requestIds = new Set(requests.map((m) => m.id));

// 2. Look up the recipients. Replies can come from any address of the same mailbox.
const written = new Map();
for (const mail of requests) {
  for (const a of recipientsOf(mail)) {
    const key = norm(a.address);
    const known = written.get(key);
    if (!known) written.set(key, { name: a.name, address: a.address, sentAt: Date.parse(mail.sentAt) });
    else known.sentAt = Math.min(known.sentAt, Date.parse(mail.sentAt));
  }
}

const lookUp = async (addresses) => {
  const chunks = [];
  for (let i = 0; i < addresses.length; i += 10) chunks.push(addresses.slice(i, i + 10));
  const results = await Promise.all(chunks.map((chunk) => tools.lookUpPeople({ addresses: chunk })));
  const byAddress = new Map();
  for (const person of results.flat()) {
    for (const address of [person.primaryAddress, ...person.aliases]) byAddress.set(norm(address), person);
  }
  return byAddress;
};

const directory = await lookUp([...written.values()].map((w) => w.address));
const contacts = new Map();
const contactByAddress = new Map();
for (const [address, w] of written) {
  const person = directory.get(address) ?? null;
  const key = person ? `person:${person.id}` : `address:${address}`;
  if (!contacts.has(key)) {
    contacts.set(key, { ...w, person, answers: [], autoReplies: [], otherMails: [] });
  }
  const contact = contacts.get(key);
  contact.sentAt = Math.min(contact.sentAt, w.sentAt);
  contactByAddress.set(address, contact);
  if (person) {
    [person.primaryAddress, ...person.aliases].forEach((a) => contactByAddress.set(norm(a), contact));
  }
}

// 3. Read the conversations and sort the replies.
const conversationIds = [...new Set(requests.map((m) => m.conversationId))];
const conversations = await Promise.all(
  conversationIds.map((conversationId) => tools.getConversation({ conversationId })),
);
const firstRequest = Math.min(...requests.map((m) => Date.parse(m.sentAt)));
const repliesFromOthers = [];
conversations.forEach((mails) => {
  const writtenTo = [
    ...new Set(mails.filter((m) => requestIds.has(m.id)).flatMap((m) => recipientsOf(m).map((a) => a.name || a.address))),
  ];
  for (const mail of mails) {
    const from = norm(mail.from.address);
    if (me.has(from)) continue;
    const contact = contactByAddress.get(from);
    if (contact) {
      if (Date.parse(mail.sentAt) < contact.sentAt) continue;
      (mail.isAutoReply ? contact.autoReplies : contact.answers).push(mail);
    } else if (!mail.isAutoReply && Date.parse(mail.sentAt) >= firstRequest) {
      repliesFromOthers.push({ mail, writtenTo: writtenTo.length <= 3 ? writtenTo : null });
    }
  }
});

// 4. Somebody may have answered with a new mail instead of a reply.
const isPending = (contact) => contact.answers.length === 0;
const inbox = (
  await Promise.all(
    ["training", "data protection"].map((query) => searchAll({ folder: "inbox", query, sentFrom: DAY })),
  )
).flat();
const strayMails = new Map();
for (const mail of inbox) {
  const contact = contactByAddress.get(norm(mail.from.address));
  if (!contact || !isPending(contact) || conversationIds.includes(mail.conversationId)) continue;
  if (Date.parse(mail.sentAt) >= contact.sentAt) strayMails.set(mail.id, { mail, contact });
}
const strayConversationIds = [...new Set([...strayMails.values()].map((s) => s.mail.conversationId))];
const strayConversations = await Promise.all(
  strayConversationIds.map((conversationId) => tools.getConversation({ conversationId })),
);
for (const mail of strayConversations.flat()) {
  const stray = strayMails.get(mail.id);
  if (stray) (mail.isAutoReply ? stray.contact.autoReplies : stray.contact.otherMails).push(mail);
}

const otherSenders = await lookUp([...new Set(repliesFromOthers.map((r) => norm(r.mail.from.address)))]);

const excerpt = (mail) => ({
  sentAt: mail.sentAt,
  subject: mail.subject,
  text: mail.bodyText.replace(/\s+/g, " ").trim().slice(0, 300),
});
const describe = (c) => ({
  name: c.person?.displayName ?? (c.name || c.address),
  faculty: c.person?.faculty ?? null,
});
const byFaculty = (a, b) =>
  (a.faculty ?? "￿").localeCompare(b.faculty ?? "￿") || a.name.localeCompare(b.name);

const all = [...contacts.values()];
return {
  request: requests.slice(0, 3).map((m) => ({ subject: m.subject, sentAt: m.sentAt, preview: m.preview })),
  requestMailCount: requests.length,
  copiedInAndNotCounted: [
    ...new Set(
      requests
        .flatMap((m) => m.cc)
        .filter((a) => !me.has(norm(a.address)) && !contactByAddress.has(norm(a.address)))
        .map((a) => `${a.name} <${a.address}>`),
    ),
  ],
  otherSentMailsThatDayNotCounted: candidates
    .filter((m) => !requestIds.has(m.id))
    .map((m) => ({ subject: m.subject, to: m.to.map((a) => a.name || a.address) })),
  contactsWrittenTo: all.length,
  answeredCount: all.filter((c) => !isPending(c)).length,
  notAnsweredCount: all.filter(isPending).length,
  notAnswered: all
    .filter(isPending)
    .map((c) => ({
      ...describe(c),
      phone: c.person?.officePhone || c.person?.mobilePhone || null,
      phoneIs: c.person?.officePhone ? "office" : c.person?.mobilePhone ? "mobile" : null,
      email: c.address,
      ...(c.person ? {} : { note: "Not in the university directory" }),
      ...(c.autoReplies.length > 0 ? { outOfOffice: excerpt(c.autoReplies[c.autoReplies.length - 1]) } : {}),
      // A separate mail about the training: may be an answer after all.
      ...(c.otherMails.length > 0 ? { possibleAnswerInSeparateMail: c.otherMails.map(excerpt) } : {}),
    }))
    .sort(byFaculty),
  answered: all
    .filter((c) => !isPending(c))
    .map((c) => ({ ...describe(c), answeredAt: c.answers[0].sentAt, preview: c.answers[0].preview }))
    .sort(byFaculty),
  // Replies from people who were not written to, for example on behalf of a contact.
  repliesFromOthers: repliesFromOthers.map(({ mail, writtenTo }) => ({
    from: mail.from.name || mail.from.address,
    faculty: otherSenders.get(norm(mail.from.address))?.faculty ?? null,
    conversationWith: writtenTo,
    ...excerpt(mail),
  })),
};
