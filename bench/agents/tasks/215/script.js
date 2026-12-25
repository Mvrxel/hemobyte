const HEADS = 7;
const THIS_YEAR = "2026";

const [order, lists] = await Promise.all([
  tools.getOrder({ orderNumber: "88-20416" }),
  tools.listSharedLists({}),
]);

const cents = (amount) => Math.round(amount * 100);
const articleKey = (articleNo) => articleNo.replace(/\s+/g, "").toUpperCase();
const words = (title) =>
  title
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);

// Order lines that an entry of the list stands for. Entries typed in by hand have no article number.
function findLines(entry) {
  if (entry.articleNo) {
    return order.lines.filter((line) => articleKey(line.articleNo) === articleKey(entry.articleNo));
  }
  const wanted = words(entry.title);
  if (wanted.length === 0) return [];
  const same = order.lines.filter((line) => words(line.title).join(" ") === wanted.join(" "));
  if (same.length > 0) return same;
  const similar = order.lines.filter((line) => {
    const offered = words(line.title);
    return wanted.every((word) => offered.includes(word)) || offered.every((word) => wanted.includes(word));
  });
  // Only take a similar title when there is no doubt which article it is.
  return new Set(similar.map((line) => articleKey(line.articleNo))).size === 1 ? similar : [];
}

// The right list is the one that covers the order. A list with another year in its title comes last.
const candidates = (
  await Promise.all(
    lists.map(async (list) => {
      const entries = await tools.getListEntries({ listId: list.id });
      const years = list.title.match(/\b20\d\d\b/g) ?? [];
      return {
        list,
        entries,
        covered: new Set(entries.flatMap(findLines)).size,
        otherYear: years.length > 0 && !years.includes(THIS_YEAR) ? 1 : 0,
      };
    }),
  )
)
  .filter((candidate) => candidate.covered > 0)
  .sort(
    (a, b) =>
      a.otherYear - b.otherYear ||
      b.covered - a.covered ||
      b.list.updatedOn.localeCompare(a.list.updatedOn),
  );

if (candidates.length === 0) {
  return {
    problem: "None of the shared lists contains anything from this order",
    lists: lists.map(({ title, owner, updatedOn }) => ({ title, owner, updatedOn })),
  };
}
const { list, entries } = candidates[0];

let people = [...new Set([...list.members, list.owner, ...entries.map((entry) => entry.addedBy)])];
const isRuth = (name) => /^ruth\b/i.test(name.trim());
if (people.length > HEADS) {
  const withEntries = people.filter((name) => isRuth(name) || entries.some((entry) => entry.addedBy === name));
  if (withEntries.length === HEADS) people = withEntries;
}
if (people.filter(isRuth).length !== 1) {
  return { problem: "Could not tell which member of the list is Ruth", list: list.title, people };
}

const percent = order.voucher ? order.voucher.percent : 0;
const shippingCents = cents(order.shipping);
const listedByArticle = new Map();
const notInOrder = [];
const unavailable = [];
const matchedByTitle = [];

const accounts = new Map(people.map((name) => [name, { goods: 0, items: [] }]));
for (const entry of entries) {
  const lines = findLines(entry);
  const label = { who: entry.addedBy, title: entry.title, quantity: entry.quantity };
  if (lines.length === 0) {
    notInOrder.push(label);
    continue;
  }
  if (!entry.articleNo) matchedByTitle.push({ ...label, orderLine: lines[0].title });
  const line = lines.find((candidate) => candidate.status === "confirmed");
  if (!line) {
    unavailable.push(label);
    continue;
  }
  const key = articleKey(line.articleNo);
  listedByArticle.set(key, (listedByArticle.get(key) ?? 0) + entry.quantity);
  const price = entry.quantity * cents(line.unitPrice);
  const account = accounts.get(entry.addedBy);
  if (!account) continue;
  account.goods += price;
  account.items.push(`${entry.quantity} x ${line.title}: ${(price / 100).toFixed(2)}`);
}

// Goods minus the voucher percentage plus a seventh of the shipping, rounded once at the end.
const shareCents = (goods) =>
  Math.round((goods * (100 - percent) * HEADS + shippingCents * 100) / (100 * HEADS));

const others = people
  .filter((name) => !isRuth(name))
  .map((name) => {
    const { goods, items } = accounts.get(name);
    return { name, owes: shareCents(goods) / 100, goodsBeforeVoucher: goods / 100, items };
  });
const othersCents = others.reduce((sum, person) => sum + cents(person.owes), 0);
const ruth = accounts.get(people.find(isRuth));
const ruthOwnCents = shareCents(ruth.goods);
const ruthPaysCents = cents(order.total) - othersCents;

const orderedByArticle = new Map();
for (const line of order.lines) {
  if (line.status !== "confirmed") continue;
  const key = articleKey(line.articleNo);
  const known = orderedByArticle.get(key) ?? { title: line.title, ordered: 0 };
  known.ordered += line.quantity;
  orderedByArticle.set(key, known);
}
const quantityMismatches = [...orderedByArticle]
  .map(([key, { title, ordered }]) => ({ title, ordered, onList: listedByArticle.get(key) ?? 0 }))
  .filter((article) => article.ordered !== article.onList);

return {
  currency: order.currency,
  order: {
    orderNumber: order.orderNumber,
    orderedOn: order.orderedOn,
    subtotal: order.subtotal,
    voucherPercent: percent,
    voucherAmount: order.voucher ? order.voucher.amount : 0,
    shipping: order.shipping,
    total: order.total,
  },
  list: { title: list.title, updatedOn: list.updatedOn },
  others,
  othersTotal: othersCents / 100,
  ruth: {
    leftToPay: ruthPaysCents / 100,
    ownShare: ruthOwnCents / 100,
    // More than a few cents here means that the list and the order do not match.
    difference: (ruthPaysCents - ruthOwnCents) / 100,
    items: ruth.items,
  },
  checks: {
    peopleOnList: people.length,
    expectedPeople: HEADS,
    unavailableNotCharged: unavailable,
    onListButNotInOrder: notInOrder,
    quantityMismatches,
    matchedByTitleOnly: matchedByTitle,
    notes: entries
      .filter((entry) => entry.note)
      .map((entry) => ({ who: entry.addedBy, title: entry.title, note: entry.note })),
  },
};
