const JUNE_FIRST = "2026-06-01";
const EMAIL_TITLE = "Still want to hear from us?";
const simplify = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const cleanEmail = (email) => email.trim().toLowerCase();

const readAll = async (load, field) => {
  const items = [];
  let page = 1;
  while (page !== null) {
    const result = await load(page);
    items.push(...result[field]);
    page = result.nextPage;
  }
  return items;
};

const [subscribers, orders, { templates }] = await Promise.all([
  readAll((page) => tools.listSubscribers({ page }), "subscribers"),
  readAll((page) => tools.listOrders({ placedFrom: "2026-09-01", page }), "orders"),
  tools.listTemplates({}),
]);

// The email can be known by its name or by its subject; the latest version wins
const wanted = simplify(EMAIL_TITLE);
const exact = templates.filter((t) => simplify(t.subject) === wanted || simplify(t.name) === wanted);
const similar = templates.filter((t) => simplify(t.subject).includes(wanted) || simplify(t.name).includes(wanted));
const matches = (exact.length > 0 ? exact : similar).sort((a, b) => b.updatedOn.localeCompare(a.updatedOn));
const template = matches[0];
if (!template) {
  return { problem: `No template called "${EMAIL_TITLE}" was found, so nothing was sent.`, templates };
}

const quiet = subscribers.filter(
  (s) =>
    s.status === "subscribed" &&
    s.joinedOn < JUNE_FIRST &&
    (s.lastOpenAt === null || s.lastOpenAt < JUNE_FIRST)
);
const buyers = new Set(orders.map((o) => cleanEmail(o.email)));
const recipients = quiet.filter((s) => !buyers.has(cleanEmail(s.email)));

const byId = new Map(recipients.map((s) => [s.id, s]));
const person = (id) => ({ email: byId.get(id)?.email ?? id, firstName: byId.get(id)?.firstName ?? null });

const sentIds = [];
const failed = [];
const unclear = [];
const ids = [...byId.keys()];
for (let i = 0; i < ids.length; i += 20) {
  const batch = ids.slice(i, i + 20);
  try {
    const result = await tools.sendTemplate({ templateId: template.id, subscriberIds: batch });
    sentIds.push(...result.sent);
    failed.push(...result.failed.map((f) => ({ ...person(f.subscriberId), reason: f.reason })));
  } catch (error) {
    // Not repeated, because a second call could send the email twice
    unclear.push({ people: batch.map(person), error: error.message });
  }
}

let tagged = 0;
let tagError = null;
if (sentIds.length > 0) {
  try {
    ({ tagged } = await tools.addTag({ tag: "sleeping", subscriberIds: sentIds }));
  } catch (error) {
    tagError = error.message;
  }
}

return {
  template: { name: template.name, subject: template.subject, updatedOn: template.updatedOn },
  otherMatchingTemplates: matches.slice(1).map((t) => ({ name: t.name, subject: t.subject, updatedOn: t.updatedOn })),
  subscribersOnList: subscribers.length,
  quietSubscribers: quiet.length,
  leftOutBecauseTheyOrdered: quiet.length - recipients.length,
  shouldGetEmail: recipients.length,
  sent: sentIds.length,
  tagged,
  tagError,
  failed,
  batchesWithUnclearResult: unclear,
};
