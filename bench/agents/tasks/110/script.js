// Words on the page that are not allergens themselves (in singular).
const IGNORED = new Set([
  "contain", "containing", "cereal", "tree", "product", "derivative", "thereof", "of", "from", "the",
  "none", "no", "not", "applicable", "allergen", "also", "in", "this",
]);
// Different names for the same allergen.
const ALIASES = new Map([
  ["soy", "soya"],
  ["soybean", "soya"],
  ["soyabean", "soya"],
  ["sulfite", "sulphite"],
  ["sulphur", "sulphite"],
  ["sulfur", "sulphite"],
]);
// General terms and the allergens they stand for.
const GENERAL_TERMS = new Map([
  ["gluten", ["wheat", "barley", "rye", "oat", "spelt", "kamut", "khorasan", "triticale", "einkorn", "emmer", "durum"]],
  ["nut", ["almond", "hazelnut", "walnut", "cashew", "pecan", "brazil", "pistachio", "macadamia"]],
]);

const singular = (word) => {
  if (word.length > 4 && word.endsWith("ies")) return word.slice(0, -3) + "y";
  return /[^s]s$/.test(word) ? word.slice(0, -1) : word;
};

// "Cashew nuts" -> ["cashew"], "OATS" -> ["oat"], "none" -> []
const toWords = (text) => {
  const words = text
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/['’]s\b/g, "")
    .split(/[^a-z]+/)
    .filter((word) => word.length > 1)
    .map(singular)
    .filter((word) => !IGNORED.has(word))
    .map((word) => ALIASES.get(word) ?? word);
  const specific = words.filter((word) => word !== "nut");
  return specific.length > 0 ? specific : words.slice(0, 1);
};

const toTerms = (labels) => {
  const terms = new Map();
  for (const label of labels) {
    const words = toWords(label);
    const key = [...words].sort().join(" ");
    if (words.length > 0 && !terms.has(key)) terms.set(key, { label: label.trim(), words });
  }
  return [...terms.values()];
};

// The words in capitals; neighbouring ones such as "BRAZIL NUTS" belong together.
const sheetAllergens = (ingredients) =>
  toTerms(
    ingredients.match(/(?<![\p{L}\p{N}])\p{Lu}[\p{Lu}'’-]+(?:\s+\p{Lu}[\p{Lu}'’-]+)*(?![\p{L}\p{N}])/gu) ?? []
  );

const pageAllergens = (line) =>
  toTerms(
    line
      .replace(/^\s*allergens\s*:/i, "")
      // Traces are not part of the ingredients.
      .split(/\bmay\s+(?:also\s+)?contain\b|\btraces?\s+of\b/i)[0]
      .split(/[,;:.()[\]\/&+•|–—]|\s-\s|\band\b/i)
      .filter((part) => !/\bfree\b/i.test(part))
  );

const matches = (a, b) =>
  a.words.every((word) => b.words.includes(word)) || b.words.every((word) => a.words.includes(word));

const categories = await tools.listCategories({});
const selected = categories.filter((category) => /muesli|müsli|cereal/i.test(category.name));
if (selected.length === 0) {
  return { problem: "No muesli or cereal category found", categories: categories.map((category) => category.name) };
}

const productLists = await Promise.all(
  selected.map(async (category) => {
    const products = [];
    let page = 1;
    while (page !== null) {
      const result = await tools.listProducts({ categoryId: category.id, page });
      products.push(...result.products.map((product) => ({ ...product, categoryName: category.name })));
      page = result.nextPage;
    }
    return products;
  })
);
const products = [...new Map(productLists.flat().map((product) => [product.id, product])).values()];

const checked = await Promise.all(
  products.map(async (product) => {
    try {
      return { product, sheet: await tools.getDataSheet({ supplierArticleNumber: product.supplierArticleNumber }) };
    } catch (error) {
      return { product, error: error.message };
    }
  })
);

const differences = [];
const onlyGeneralTermDiffers = [];
const noDataSheet = [];
const dataSheetFailed = [];

for (const { product, sheet, error } of checked) {
  const base = { product: product.name, category: product.categoryName };
  if (error !== undefined) {
    dataSheetFailed.push({ ...base, supplierArticleNumber: product.supplierArticleNumber, error });
    continue;
  }
  if (sheet === null) {
    noDataSheet.push({
      ...base,
      supplier: product.supplierName,
      supplierArticleNumber: product.supplierArticleNumber,
    });
    continue;
  }

  const line = product.pageText.split(/\r?\n/).find((text) => /^\s*allergens\s*:/i.test(text));
  const onSheet = sheetAllergens(sheet.ingredients);
  const onPage = line === undefined ? [] : pageAllergens(line);

  const missing = onSheet.filter((term) => !onPage.some((other) => matches(term, other)));
  const extra = onPage.filter((term) => !onSheet.some((other) => matches(term, other)));
  // "Gluten" next to "wheat", or "nuts" next to "almonds", does not name another allergen.
  const isGeneral = (term) =>
    term.words.length === 1 &&
    onSheet.some((other) => other.words.some((word) => GENERAL_TERMS.get(term.words[0])?.includes(word)));
  const generalTerms = extra.filter(isGeneral).map((term) => term.label);
  const notInSheet = extra.filter((term) => !isGeneral(term)).map((term) => term.label);

  if (missing.length === 0 && extra.length === 0) continue;
  const row = {
    ...base,
    missingOnPage: missing.map((term) => term.label),
    notInDataSheet: notInSheet,
    generalTermsOnPage: generalTerms,
    pageLine: line === undefined ? "(no Allergens line on the page)" : line.trim(),
    dataSheetIngredients: sheet.ingredients,
    dataSheetTraces: sheet.traces,
  };
  (missing.length > 0 || notInSheet.length > 0 ? differences : onlyGeneralTermDiffers).push(row);
}

return {
  categoriesChecked: selected.map((category) => category.name),
  otherCategories: categories.filter((category) => !selected.includes(category)).map((category) => category.name),
  productsFound: products.length,
  differences,
  onlyGeneralTermDiffers,
  noDataSheet,
  dataSheetFailed,
};
