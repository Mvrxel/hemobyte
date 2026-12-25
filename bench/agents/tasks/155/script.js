const SIZES = ["XS", "S", "M", "L", "XL", "XXL"];
const NO_SIZE = "size not given";
const clean = (value) => value.trim().replace(/\s+/g, " ");
const isHoodie = (line) => /hood(ie|y)/i.test(line.product);

const [campaigns, tamsins] = await Promise.all([
  tools.listCampaigns({}),
  tools.searchContacts({ query: "Tamsin" }),
]);

// The campaign that closed last night (evening of 18 October up to now).
const windowStart = Date.parse("2026-10-18T12:00:00Z");
const now = Date.parse("2026-10-19T08:30:00Z");
const closedLastNight = campaigns.filter((c) => {
  const closesAt = Date.parse(c.closesAt);
  return c.state !== "draft" && closesAt >= windowStart && closesAt <= now;
});
const winter = closedLastNight.filter((c) => /winter/i.test(c.title));
const matches = winter.length > 0 ? winter : closedLastNight;
if (matches.length !== 1) {
  return {
    sent: false,
    problem: "Could not tell which campaign is the winter pre-order that closed last night.",
    campaigns: (matches.length > 0 ? matches : campaigns.slice(0, 10)).map((c) => ({
      title: c.title,
      closesAt: c.closesAt,
      state: c.state,
      orderCount: c.orderCount,
    })),
  };
}
const campaign = matches[0];

const orders = [];
let page = 1;
while (page) {
  const result = await tools.listPreOrders({ campaignId: campaign.id, page });
  orders.push(...result.orders);
  page = result.nextPage;
}

const groups = new Map();
const otherProducts = {};
const paidOrders = orders.filter((o) => o.status === "paid");
let total = 0;
for (const order of paidOrders) {
  for (const line of order.lines) {
    const product = clean(line.product);
    if (!isHoodie(line)) {
      otherProducts[product] = (otherProducts[product] ?? 0) + line.quantity;
      continue;
    }
    const colour = clean(line.colour);
    const key = `${product}|${colour}`.toLowerCase();
    const group = groups.get(key) ?? { product, colour, sizes: {}, total: 0 };
    const size = line.size ?? NO_SIZE;
    group.sizes[size] = (group.sizes[size] ?? 0) + line.quantity;
    group.total += line.quantity;
    groups.set(key, group);
    total += line.quantity;
  }
}

const counts = [...groups.values()].sort(
  (a, b) => a.product.localeCompare(b.product) || a.colour.localeCompare(b.colour)
);
const severalProducts = new Set(counts.map((g) => g.product.toLowerCase())).size > 1;
const blocks = counts.map((group) => {
  const heading = severalProducts ? `${group.product}, ${group.colour}` : group.colour;
  const sizeLines = [...SIZES, NO_SIZE]
    .filter((size) => group.sizes[size])
    .map((size) => `  ${size}: ${group.sizes[size]}`);
  return [`${heading} (${group.total} in all)`, ...sizeLines].join("\n");
});

const awaiting = orders.filter((o) => o.status === "awaiting_payment");
const summary = {
  campaign: campaign.title,
  counts: counts.map((g) => ({ product: g.product, colour: g.colour, sizes: g.sizes, total: g.total })),
  total,
  paidOrders: paidOrders.length,
  leftOutUnpaid: {
    orders: awaiting.length,
    hoodies: awaiting
      .flatMap((o) => o.lines)
      .filter(isHoodie)
      .reduce((sum, line) => sum + line.quantity, 0),
  },
  otherProductsLeftOut: otherProducts,
};

if (total === 0) {
  return { sent: false, problem: "There are no hoodies in the paid orders.", ...summary };
}

const recipients = new Map();
for (const contact of tamsins) {
  const atInkwell = [contact.company, contact.name, contact.email].some((v) => /inkwell/i.test(v ?? ""));
  if (/tamsin/i.test(contact.name) && atInkwell && contact.email) {
    recipients.set(contact.email.trim().toLowerCase(), contact);
  }
}
if (recipients.size !== 1) {
  return {
    sent: false,
    problem:
      recipients.size === 0
        ? "Found no Tamsin at Inkwell in the address book."
        : "Found more than one address for Tamsin at Inkwell.",
    contacts: (recipients.size === 0 ? tamsins : [...recipients.values()]).map((c) => ({
      name: c.name,
      company: c.company,
      email: c.email,
    })),
    ...summary,
  };
}
const [recipient] = recipients.values();

const subject = `Rowing club winter pre-order: ${total} hoodies`;
const body = [
  "Hi Tamsin,",
  "Our rowing club's winter pre-order has closed. These are the hoodies we need, by colour and size:",
  ...blocks,
  `Total: ${total} hoodies`,
  "Kind regards,\nThe rowing club shop",
].join("\n\n");

try {
  await tools.sendEmail({ to: recipient.email, subject, body });
} catch (error) {
  return { sent: false, problem: `Sending failed: ${error.message}`, to: recipient.email, subject, body, ...summary };
}

return {
  sent: true,
  to: { name: recipient.name, company: recipient.company, email: recipient.email },
  subject,
  body,
  ...summary,
};
