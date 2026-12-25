const PHRASE = "Purchase order number needed";
// Our mails went out last week, so older messages belong to something else.
const SINCE = Date.parse("2026-02-09T00:00:00Z");

const { messages } = await tools.searchMessages({ mailbox: "orders", subjectContains: PHRASE });
const replies = messages
  .filter((m) => Date.parse(m.receivedAt) >= SINCE)
  .sort((a, b) => Date.parse(a.receivedAt) - Date.parse(b.receivedAt));

// Ten digits that start with 45, with or without spaces and dashes in between. "+45 ..." is a Danish phone number.
const GAP = "[ \\t\\u00a0\\u2009\\u202f\\u2010-\\u2015-]{0,3}";
const poPattern = () => new RegExp(`(?<![\\d+]|\\+ )4${GAP}5(?:${GAP}\\d){8}(?!\\d)`, "g");
const OTHER_NUMBER = /\b(?:tel|telephone|telefon|phone|mobile|mobil|mob|cell|fax|tlf|iban)\b[\s.:]*(?:no|nr|number)?[^\w+]*(?:[A-Z]{2})?$/i;

const findPoNumbers = (text) =>
  [...text.matchAll(poPattern())]
    .filter((match) => !OTHER_NUMBER.test(text.slice(Math.max(0, match.index - 40), match.index)))
    .map((match) => match[0].replace(/\D/g, ""));

const isQuoted = (line) => /^\s*>/.test(line);
const ownText = (body) => body.split(/\r?\n/).filter((line) => !isQuoted(line)).join("\n").trim();
const quotedText = (body) =>
  body
    .split(/\r?\n/)
    .filter(isQuoted)
    .map((line) => line.replace(/^[\s>]+/, ""))
    .join("\n");

// Our order number is in the subject or, failing that, in the mail of ours that they quote.
const TOKEN = "(?:[A-Z]{1,5}[-/]?)?\\d+[A-Z]{0,2}(?:[-/]\\d+)*";
const afterTheWordOrder = new RegExp(`(?<!purchase\\s)\\border\\s*(?:number|no\\.?|nr\\.?)?\\s*[:#]?\\s*(${TOKEN})\\b`, "i");
const anyNumber = new RegExp(`\\b(${TOKEN})\\b`, "i");

function findOrderNumber(message) {
  const subject = message.subject.replace(poPattern(), " ");
  const at = subject.toLowerCase().indexOf(PHRASE.toLowerCase());
  const after = at < 0 ? subject : subject.slice(at + PHRASE.length);
  const before = at < 0 ? "" : subject.slice(0, at);
  const quoted = quotedText(message.body).replace(poPattern(), " ");
  const own = ownText(message.body).replace(poPattern(), " ");
  const match =
    after.match(afterTheWordOrder) ??
    after.match(anyNumber) ??
    before.match(afterTheWordOrder) ??
    quoted.match(afterTheWordOrder) ??
    own.match(afterTheWordOrder);
  return match ? match[1].toUpperCase() : null;
}

const parsed = replies.map((message) => {
  const inBody = findPoNumbers(ownText(message.body));
  return {
    message,
    orderNumber: findOrderNumber(message),
    poNumbers: inBody.length ? inBody : findPoNumbers(message.subject),
  };
});

// A reply without our order number belongs to the only order that the same sender or customer wrote about.
for (const reply of parsed) {
  if (reply.orderNumber) continue;
  const { from, customerName } = reply.message;
  const orders = new Set(
    parsed
      .filter(
        (other) =>
          other.orderNumber &&
          (other.message.from.email.toLowerCase() === from.email.toLowerCase() ||
            (customerName !== null && other.message.customerName === customerName)),
      )
      .map((other) => other.orderNumber),
  );
  if (orders.size === 1) reply.assignedOrder = [...orders][0];
}

const groups = new Map();
for (const reply of parsed) {
  const orderNumber = reply.orderNumber ?? reply.assignedOrder ?? null;
  const key = orderNumber ?? `sender:${reply.message.from.email.toLowerCase()}`;
  if (!groups.has(key)) groups.set(key, { orderNumber, replies: [] });
  groups.get(key).replies.push(reply);
}

const table = [];
const pleaseCheck = [];
for (const { orderNumber, replies: own } of groups.values()) {
  const latest = own[own.length - 1].message;
  const known = own.filter((r) => r.message.customerName !== null).pop();
  const customer = known?.message.customerName ?? `${latest.from.name || latest.from.email} (not in our records)`;
  const withNumber = own.filter((r) => r.poNumbers.length).pop();
  const poNumber = withNumber ? withNumber.poNumbers[withNumber.poNumbers.length - 1] : "missing";
  table.push({ orderNumber: orderNumber ?? "unknown", customer, poNumber });

  const reasons = [];
  if (!orderNumber) reasons.push("our order number was not found");
  if (!withNumber) reasons.push("no PO number given");
  if (withNumber && new Set(withNumber.poNumbers).size > 1) reasons.push("several PO numbers in one message, the last one was taken");
  if (new Set(own.map((r) => r.message.customerName).filter(Boolean)).size > 1) reasons.push("replies from different customers");
  if (new Set(own.flatMap((r) => r.poNumbers)).size > 1 && own.filter((r) => r.poNumbers.length).length > 1) {
    reasons.push("the PO number was changed in a later message");
  }
  if (reasons.length) {
    pleaseCheck.push({
      orderNumber,
      customer,
      reasons,
      messages: own.map((r) => ({
        receivedAt: r.message.receivedAt,
        from: `${r.message.from.name} <${r.message.from.email}>`,
        subject: r.message.subject,
        text: ownText(r.message.body).slice(0, 600),
        poNumbers: r.poNumbers,
        poNumbersInQuotedText: findPoNumbers(quotedText(r.message.body)),
        hasAttachments: r.message.hasAttachments,
      })),
    });
  }
}

table.sort((a, b) => {
  const unknown = (a.orderNumber === "unknown") - (b.orderNumber === "unknown");
  return unknown || a.orderNumber.localeCompare(b.orderNumber, "en", { numeric: true });
});

return {
  table,
  missingCount: table.filter((row) => row.poNumber === "missing").length,
  repliesRead: replies.length,
  olderMessagesIgnored: messages.length - replies.length,
  exampleSubjects: [...new Set(replies.map((m) => m.subject))].slice(0, 3),
  pleaseCheck,
  note: "Only incoming mail can be searched, so customers who have not answered at all are not in the table.",
};
