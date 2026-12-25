const paidPence = 2019128;
const paidOn = Date.parse("2026-11-09T23:59:59Z");
const maxSolutions = 300;
const maxShown = 10;

// Search by the first word, in case the name is stored with "and" instead of "&".
const { customers: found } = await tools.searchCustomers({ name: "Harlow" });
let customers = found.filter((c) => /harlow/i.test(c.name) && /finch/i.test(c.name));
const logistics = customers.filter((c) => /logistics/i.test(c.name));
if (logistics.length > 0) customers = logistics;
if (customers.length === 0) {
  return { error: "Customer not found.", similarNames: found.map((c) => c.name) };
}

const describe = (item) => ({
  documentNumber: item.documentNumber,
  type: item.type,
  documentDate: item.documentDate,
  dueDate: item.dueDate,
  openAmount: item.openAmount,
  customerReference: item.customerReference,
});

const findCombinations = (items) => {
  // Start with all credit notes taken off. Then every item can only add to the sum:
  // an invoice when it is paid, a credit note when it is not used after all.
  const goal = items.reduce((sum, item) => (item.pence < 0 ? sum - item.pence : sum), paidPence);
  const sizes = items.map((item) => Math.abs(item.pence));

  // Bit s of reachable[i] is set if some of the items from i on add up to s.
  const reachable = new Array(items.length + 1);
  reachable[items.length] = 1n;
  for (let i = items.length - 1; i >= 0; i--) {
    const without = reachable[i + 1];
    reachable[i] =
      sizes[i] > goal ? without : BigInt.asUintN(goal + 1, without | (without << BigInt(sizes[i])));
  }
  const canReach = (i, rest) => rest >= 0 && ((reachable[i] >> BigInt(rest)) & 1n) === 1n;

  // Only follows paths that lead to an exact match.
  const combinations = [];
  const walk = (i, rest, added) => {
    if (combinations.length >= maxSolutions || !canReach(i, rest)) return;
    if (i === items.length) {
      combinations.push(items.filter((item, k) => added.has(k) === item.pence > 0));
      return;
    }
    walk(i + 1, rest - sizes[i], new Set(added).add(i));
    walk(i + 1, rest, added);
  };
  walk(0, goal, new Set());
  return combinations;
};

const results = [];
for (const customer of customers) {
  const { items: openItems } = await tools.listOpenItems({ customerId: customer.id });
  const items = openItems
    .map((item) => ({ ...item, pence: Math.round(item.openAmount * 100) }))
    // Something dated after the payment cannot be part of it.
    .filter((item) => item.pence !== 0 && !(Date.parse(item.documentDate) > paidOn));

  // If several combinations fit, the likeliest is the one closest to "everything that was due":
  // count the due invoices it leaves out and the invoices it pays early.
  const oddities = (combination) =>
    items.filter((item) => item.pence > 0 && combination.includes(item) !== Date.parse(item.dueDate) <= paidOn).length;

  const combinations = findCombinations(items);
  const ranked = combinations
    .map((combination) => ({ combination, oddities: oddities(combination) }))
    .sort((a, b) => a.oddities - b.oddities);

  results.push({
    customer: customer.name,
    city: customer.city,
    balance: customer.balance,
    exactCombinations: combinations.length,
    searchStoppedEarly: combinations.length >= maxSolutions,
    combinations: ranked.slice(0, maxShown).map(({ combination, oddities }) => ({
      invoices: combination.filter((item) => item.pence > 0).map(describe),
      creditNotes: combination.filter((item) => item.pence < 0).map(describe),
      total: combination.reduce((sum, item) => sum + item.pence, 0) / 100,
      dueInvoicesLeftOutOrPaidEarly: oddities,
    })),
    allOpenItems: openItems.map(describe),
  });
}

return { paid: paidPence / 100, results };
