const { messages } = await tools.listMessages({
  mailbox: "returns",
  receivedFrom: "2026-10-19T00:00:00Z",
  receivedTo: "2026-10-20T00:00:00Z",
});

// Characters that people put between the letters and digits. Line breaks are left out on purpose,
// so that a number on the next line is not taken for the end of an order number.
const SEP = "[ \\t\\u00a0\\u2009\\u202f.,_/\\-\\u2010-\\u2015]*";
const PREFIX = `(?<![a-z0-9])n${SEP}b${SEP}[:#]?${SEP}`;
const ORDER_NUMBER = new RegExp(`${PREFIX}((?:\\d${SEP}){7}\\d)(?!\\d)`, "gi");
const INCOMPLETE_NUMBER = new RegExp(`${PREFIX}(?:\\d${SEP}){4,}`, "gi");
const BARE_NUMBER = /(?<!\d)\d{8}(?!\d)/g;

const findOrders = (text) => [
  ...new Set([...text.matchAll(ORDER_NUMBER)].map((match) => `NB-${match[1].replace(/\D/g, "")}`)),
];

const senders = new Map();
for (const message of messages) {
  const lines = message.body.split(/\r?\n/);
  const ownText = lines.filter((line) => !/^\s*>/.test(line)).join("\n");
  const quotedText = lines
    .filter((line) => /^\s*>/.test(line))
    .map((line) => line.replace(/^[\s>]+/, ""))
    .join("\n");

  const key = message.from.address.trim().toLowerCase();
  if (!senders.has(key)) {
    senders.set(key, { address: message.from.address, orders: new Set(), withoutNumber: [] });
  }
  const sender = senders.get(key);

  const orders = [...findOrders(message.subject), ...findOrders(ownText)];
  if (orders.length > 0) {
    orders.forEach((order) => sender.orders.add(order));
    continue;
  }

  // No valid number in what the sender wrote. Keep what could help to find the order.
  const written = `${message.subject}\n${ownText}`;
  const hints = {
    onlyInQuotedText: findOrders(quotedText),
    onlyInAttachmentName: message.attachments.flatMap((file) => findOrders(file.fileName)),
    incompleteOrTooLong: (written.match(INCOMPLETE_NUMBER) ?? []).map((text) => text.trim()),
    eightDigitsWithoutNB: written.match(BARE_NUMBER) ?? [],
  };
  sender.withoutNumber.push({
    subject: message.subject,
    receivedAt: message.receivedAt,
    ...Object.fromEntries(Object.entries(hints).filter(([, found]) => found.length > 0)),
  });
}

const rows = [];
const furtherMessagesWithoutNumber = [];
for (const { address, orders, withoutNumber } of senders.values()) {
  if (orders.size === 0) {
    rows.push({ sender: address, order: "missing", messages: withoutNumber });
    continue;
  }
  for (const order of orders) rows.push({ sender: address, order });
  for (const message of withoutNumber) furtherMessagesWithoutNumber.push({ sender: address, ...message });
}

return {
  messageCount: messages.length,
  orderCount: rows.filter((row) => row.order !== "missing").length,
  missingCount: rows.filter((row) => row.order === "missing").length,
  rows,
  // From senders who gave an order number in another message today.
  furtherMessagesWithoutNumber,
};
