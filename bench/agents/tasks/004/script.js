// Short names must stand alone, so that "SHELLEY" or "BPM" do not count as Shell or BP.
const word = (name) => new RegExp(`(?<![a-z0-9])${name}(?!['’]?[a-z])`, "i");
const FUEL = "Vehicle fuel";
const TOOLS = "Tools and materials";
const shops = [
  { shop: "Shell", category: FUEL, pattern: word("shell") },
  { shop: "Esso", category: FUEL, pattern: word("esso") },
  { shop: "BP", category: FUEL, pattern: word("bp") },
  { shop: "Screwfix", category: TOOLS, pattern: /screw\s?fix/i },
  { shop: "Toolstation", category: TOOLS, pattern: /tool\s?station/i },
  { shop: "Travis Perkins", category: TOOLS, pattern: /travis\W*perkins/i },
];
const findShop = (text) => shops.find((s) => s.pattern.test(text));

const normalise = (name) => name.toLowerCase().replace(/&/g, " and ").replace(/\s+/g, " ").trim();
const { categories } = await tools.listCategories({});
const activeCategories = categories.filter((c) => !c.archived);
const findCategory = (name) => {
  const matches = activeCategories.filter((c) => normalise(c.name) === normalise(name));
  return matches.find((c) => c.type === "expense") ?? matches[0];
};
const categoryByName = { [FUEL]: findCategory(FUEL), [TOOLS]: findCategory(TOOLS) };

const transactions = [];
let cursor;
do {
  const page = await tools.listTransactions(cursor ? { categorised: false, cursor } : { categorised: false });
  transactions.push(...page.transactions);
  cursor = page.nextCursor;
} while (cursor);

const update = async (input) => {
  const maxAttempts = 8;
  for (let attempt = 1; ; attempt++) {
    try {
      return await tools.updateTransaction(input);
    } catch (error) {
      if (attempt === maxAttempts || !/temporarily unavailable/i.test(error.message)) throw error;
    }
  }
};

const filed = {
  [FUEL]: { count: 0, byShop: {}, namesInFeed: [] },
  [TOOLS]: { count: 0, byShop: {}, namesInFeed: [] },
};
const locked = [];
const otherFailures = [];
const notFiledCategoryMissing = [];
const leftAloneButShopInDescription = [];

for (const t of transactions) {
  // The recognised name decides; the bank's text only counts when no name was recognised.
  const match = findShop(t.counterparty || t.description);
  if (!match) {
    const mentioned = t.counterparty ? findShop(t.description) : undefined;
    if (mentioned) {
      leftAloneButShopInDescription.push({
        date: t.date,
        counterparty: t.counterparty,
        description: t.description,
        amount: t.amount,
      });
    }
    continue;
  }

  const row = { date: t.date, shop: match.shop, amount: t.amount, description: t.description };
  const category = categoryByName[match.category];
  if (!category) {
    notFiledCategoryMissing.push({ ...row, category: match.category });
    continue;
  }

  try {
    await update({ transactionId: t.id, categoryId: category.id });
    const group = filed[match.category];
    group.count += 1;
    group.byShop[match.shop] = (group.byShop[match.shop] ?? 0) + 1;
    const name = t.counterparty || t.description;
    if (!group.namesInFeed.includes(name)) group.namesInFeed.push(name);
  } catch (error) {
    if (/locked/i.test(error.message)) locked.push(row);
    else otherFailures.push({ ...row, error: error.message });
  }
}

const byDate = (a, b) => a.date.localeCompare(b.date);
locked.sort(byDate);
otherFailures.sort(byDate);

return {
  uncategorisedTransactionsChecked: transactions.length,
  filed,
  locked,
  otherFailures,
  leftAloneButShopInDescription,
  notFiledCategoryMissing,
  ...(notFiledCategoryMissing.length > 0 && { activeCategories: activeCategories.map((c) => c.name) }),
};
