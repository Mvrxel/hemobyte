const { groups } = await tools.listGroups({});
const active = groups.filter((g) => !g.archived);
let candidates = active.filter((g) => /zillertal/i.test(g.name));
if (candidates.length === 0) candidates = active.filter((g) => /\bski/i.test(g.name));

async function loadExpenses(groupId) {
  const all = [];
  let page = 1;
  while (page !== null) {
    const result = await tools.listExpenses({ groupId, page });
    all.push(...result.expenses);
    page = result.nextPage;
  }
  return all.filter((e) => !e.deletedAt);
}

// The group of this trip has expenses from this month, one from an earlier year does not.
const loaded = await Promise.all(
  candidates.map(async (group) => ({ group, expenses: await loadExpenses(group.id) })),
);
const matches = loaded.filter(({ expenses }) => expenses.some((e) => e.date >= "2026-02-01"));
if (matches.length !== 1) {
  return {
    posted: false,
    reason: matches.length === 0 ? "No group found for the ski week" : "More than one group fits the ski week",
    fittingGroups: matches.map((m) => m.group.name),
    allGroups: groups.map((g) => ({ name: g.name, archived: g.archived })),
  };
}
const { group, expenses } = matches[0];
const { payments } = await tools.listPayments({ groupId: group.id });

const rates = new Map();
async function toEuros(amount, currency, day) {
  if (currency === "EUR") return amount;
  if (!rates.has(day)) {
    const { rate } = await tools.getExchangeRate({ from: currency, to: "EUR", date: day });
    rates.set(day, rate);
  }
  return amount * rates.get(day);
}

// Positive: the person gets money back. Negative: the person owes money.
const balances = new Map(group.members.map((m) => [m.id, 0]));
const add = (memberId, euros) => balances.set(memberId, (balances.get(memberId) ?? 0) + euros);

for (const expense of expenses) {
  const euros = await toEuros(expense.amount, expense.currency, expense.date);
  const totalShares = expense.split.reduce((sum, s) => sum + s.shares, 0);
  add(expense.paidBy, euros);
  for (const { memberId, shares } of expense.split) add(memberId, (-euros * shares) / totalShares);
}
for (const payment of payments) {
  const euros = await toEuros(payment.amount, payment.currency, payment.date.slice(0, 10));
  add(payment.from, euros);
  add(payment.to, -euros);
}

const sumOfBalances = [...balances.values()].reduce((sum, b) => sum + b, 0);
if (!(Math.abs(sumOfBalances) < 0.005)) {
  throw new Error(`Nothing posted: the balances add up to ${sumOfBalances} instead of 0`);
}

// Round to cents so that the amounts still add up to exactly zero.
const names = new Map(group.members.map((m) => [m.id, m.name]));
const people = [...balances].map(([id, euros]) => ({
  id,
  name: names.get(id) ?? null,
  exact: euros * 100,
  cents: Math.round(euros * 100),
}));
let excess = people.reduce((sum, p) => sum + p.cents, 0);
while (excess !== 0) {
  const step = Math.sign(excess);
  const target = people.reduce((a, b) => ((b.cents - b.exact) * step > (a.cents - a.exact) * step ? b : a));
  target.cents -= step;
  excess -= step;
}

const formatEuros = (cents) =>
  (Math.abs(cents) / 100).toLocaleString("en-GB", { style: "currency", currency: "EUR" });

const strangers = people.filter((p) => p.name === null && p.cents !== 0);
if (strangers.length > 0) {
  return {
    posted: false,
    reason: "Somebody who is no longer a member of the group has an open balance",
    balances: people.map((p) => ({ name: p.name ?? `former member ${p.id}`, euros: p.cents / 100 })),
  };
}

const members = people.filter((p) => p.name !== null).sort((a, b) => b.cents - a.cents);
const lines = members.map((p) => {
  if (p.cents > 0) return `${p.name} gets back ${formatEuros(p.cents)}`;
  if (p.cents < 0) return `${p.name} still owes ${formatEuros(p.cents)}`;
  return `${p.name} is all settled up`;
});

const text = [
  "Hi everyone, thanks for a great ski week in Zillertal! 🎿 I've added up our shared expenses, and this is where we stand:",
  "",
  ...lines,
  "",
  "Money you've already sent each other is counted, and pounds are converted at the rate of the day. Shout if something looks off!",
].join("\n");

const { postedAt } = await tools.postGroupMessage({ groupId: group.id, text });

return {
  posted: true,
  postedAt,
  group: group.name,
  text,
  balances: members.map((p) => ({ name: p.name, euros: p.cents / 100 })),
  expensesCounted: expenses.length,
  paymentsCounted: payments.length,
  paymentsInPounds: payments.filter((p) => p.currency === "GBP").length,
  poundRates: Object.fromEntries(rates),
};
