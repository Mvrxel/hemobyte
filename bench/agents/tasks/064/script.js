const plain = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const isArdeche = (g) => plain(g.name).includes("ardeche");
const isCanoe = (g) => /cano|kayak|kanu/.test(plain(g.name));

const { groups } = await tools.listGroups({});
let matches = groups.filter((g) => !g.archived && (isArdeche(g) || isCanoe(g)));
for (const test of [isArdeche, isCanoe, (g) => g.createdOn.startsWith("2026")]) {
  if (matches.length > 1 && matches.some(test)) matches = matches.filter(test);
}
if (matches.length !== 1) {
  return {
    posted: false,
    problem: "Could not tell which group is the canoe week in the Ardèche",
    groups: (matches.length ? matches : groups).map((g) => ({
      name: g.name,
      createdOn: g.createdOn,
      archived: g.archived,
      members: g.members.map((m) => m.name),
    })),
  };
}
const group = matches[0];

const [{ expenses }, { paybacks }] = await Promise.all([
  tools.listExpenses({ groupId: group.id }),
  tools.listPaybacks({ groupId: group.id }),
]);
const active = expenses.filter((e) => !e.deletedAt);

// Everything goes into the group chat at once, so stop if the data does not add up.
const memberIds = new Set(group.members.map((m) => m.id));
const oddExpenses = active.filter(
  (e) => !e.splitBetween.length || [e.paidBy, ...e.splitBetween].some((id) => !memberIds.has(id))
);
const oddPaybacks = paybacks.filter((p) => !memberIds.has(p.from) || !memberIds.has(p.to));
if (oddExpenses.length || oddPaybacks.length) {
  return {
    posted: false,
    problem: "Some entries involve people who are not in the group or have nobody to share the cost",
    group: group.name,
    members: group.members.map((m) => ({ id: m.id, name: m.name })),
    oddExpenses,
    oddPaybacks,
  };
}

// Balance in cents: above zero means the person gets money back.
const balance = new Map(group.members.map((m) => [m.id, 0]));
const add = (id, cents) => balance.set(id, balance.get(id) + cents);
for (const e of active) {
  const cents = Math.round(e.amount * 100);
  add(e.paidBy, cents);
  for (const id of e.splitBetween) add(id, -cents / e.splitBetween.length);
}
for (const p of paybacks) {
  const cents = Math.round(p.amount * 100);
  add(p.from, cents);
  add(p.to, -cents);
}

// Round to whole cents only at the end, and keep the sum of all balances at zero.
const rows = group.members.map((m) => ({
  name: m.name,
  exact: balance.get(m.id),
  cents: Math.round(balance.get(m.id)),
}));
let rest = rows.reduce((sum, r) => sum + r.cents, 0);
while (rest !== 0) {
  const step = Math.sign(rest);
  const row = rows.reduce((a, b) => ((b.cents - b.exact) * step > (a.cents - a.exact) * step ? b : a));
  row.cents -= step;
  rest -= step;
}
rows.sort((a, b) => b.cents - a.cents);

const money = (cents) => {
  const value = (Math.abs(cents) / 100).toFixed(2);
  return group.currency === "EUR" ? `€${value}` : `${value} ${group.currency}`;
};
const lines = rows.map((r) =>
  r.cents > 0
    ? `${r.name} gets back ${money(r.cents)}`
    : r.cents < 0
      ? `${r.name} still has to pay ${money(r.cents)}`
      : `${r.name} is all settled`
);
const text = ["Where we stand after the canoe week in the Ardèche, with paybacks so far already counted:", ...lines].join("\n");

let posted = false;
let postError = null;
try {
  await tools.postMessage({ groupId: group.id, text });
  posted = true;
} catch (e) {
  postError = String(e?.message ?? e);
}

return {
  posted,
  postError,
  group: group.name,
  text,
  expensesCounted: active.length,
  deletedExpensesLeftOut: expenses.length - active.length,
  totalSpent: money(active.reduce((sum, e) => sum + Math.round(e.amount * 100), 0)),
  paybacksCounted: paybacks.length,
};
