const { groups } = await tools.listGroups({});
const named = groups.filter((g) => /inter[\s-]*rail/i.test(g.name));
const ofFour = named.filter((g) => g.members.length === 4);
const candidates = (ofFour.length > 0 ? ofFour : named).sort((a, b) => b.createdOn.localeCompare(a.createdOn));
const group = candidates[0];
if (!group) {
  return {
    problem: "No expense group has Interrail in its name.",
    groups: groups.map((g) => ({ name: g.name, members: g.members.map((m) => m.name), createdOn: g.createdOn })),
  };
}

const { entries } = await tools.listEntries({ groupId: group.id });
const expenses = entries.filter((e) => e.type === "expense");

const dates = [...new Set(expenses.filter((e) => e.currency !== "EUR").map((e) => e.date))];
const ratesByDate = new Map(
  await Promise.all(dates.map(async (date) => [date, (await tools.getEuroRates({ date })).rates]))
);
// A rate says how much of the currency one euro was worth
const inEuros = (e) => (e.currency === "EUR" ? e.amount : e.amount / ratesByDate.get(e.date)[e.currency]);

const totals = {};
let total = 0;
for (const e of expenses) {
  const euros = inEuros(e);
  const category = e.category ?? "other";
  totals[category] = (totals[category] ?? 0) + euros;
  total += euros;
}

const people = group.members.length;
return {
  group: { name: group.name, createdOn: group.createdOn, members: group.members.map((m) => m.name) },
  otherInterrailGroups: named.filter((g) => g !== group).map((g) => ({ name: g.name, createdOn: g.createdOn, members: g.members.length })),
  firstExpense: expenses.map((e) => e.date).sort()[0] ?? null,
  lastExpense: expenses.map((e) => e.date).sort().at(-1) ?? null,
  // Rounded only here, so the categories can differ from the total by a euro or two
  categories: Object.entries(totals)
    .sort((a, b) => b[1] - a[1])
    .map(([category, euros]) => ({ category, euros: Math.round(euros), perPerson: Math.round(euros / people) })),
  totalEuros: Math.round(total),
  perPersonEuros: Math.round(total / people),
  expensesCounted: expenses.length,
  refundsAmongThem: expenses.filter((e) => e.amount < 0).length,
  expensesNotSharedByEveryone: expenses.filter((e) => new Set(e.sharedBy).size < people).length,
  settlementsLeftOut: entries.length - expenses.length,
};
