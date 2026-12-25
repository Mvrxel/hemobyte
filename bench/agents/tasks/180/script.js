const GUESTS = 10;
const DINNER_DAY = "2026-05-09";
const TINY = 1e-6; // guards against floating point leftovers when scaling

const words = (text) => text.toLowerCase().replace(/&/g, " and ").match(/[a-zà-ÿ0-9]+/g) ?? [];
const simplify = (text) => words(text).join(" ");
const tidy = (n) => Math.round(n * 100) / 100;

// 1. Find the three recipes. Nothing goes on the shared list unless all three are clear.
const dishes = [
  { dish: "lamb tagine", queries: ["lamb tagine"], looser: "tagine" },
  { dish: "couscous salad with feta", queries: ["couscous salad feta", "couscous feta"], looser: "couscous" },
  { dish: "orange and almond cake", queries: ["orange almond cake", "orange almond"], looser: "orange" },
];

const brief = (r) => ({ title: r.title, servings: r.servings, lastCookedOn: r.lastCookedOn });

async function findRecipe({ dish, queries, looser }) {
  for (const query of queries) {
    const { recipes } = await tools.searchRecipes({ query });
    const exact = recipes.filter((r) => simplify(r.title) === dish);
    if (exact.length === 1) return { dish, recipe: exact[0] };
    if (recipes.length === 1) return { dish, recipe: recipes[0] };
    if (recipes.length > 1) return { dish, candidates: recipes.map(brief) };
  }
  const { recipes } = await tools.searchRecipes({ query: looser });
  return { dish, candidates: recipes.map(brief) };
}

const found = await Promise.all(dishes.map(findRecipe));
const unclear = found.filter((f) => !f.recipe);
if (unclear.length > 0) {
  return {
    nothingAdded: true,
    reason: "Not every dish could be matched to exactly one recipe.",
    unclear,
    matched: found.filter((f) => f.recipe).map((f) => ({ dish: f.dish, title: f.recipe.title })),
  };
}

const [recipes, { items: pantry }, { items: shoppingList }] = await Promise.all([
  Promise.all(found.map((f) => tools.getRecipe({ recipeId: f.recipe.id }))),
  tools.listPantry({}),
  tools.getShoppingList({}),
]);

// 2. Add up what the three recipes need for ten, per ingredient.
const SEASONING = new Set(["salt", "pepper", "peppercorn", "peppercorns"]);
const SEASONING_EXTRA = new Set([
  "and", "or", "sea", "table", "rock", "kosher", "cooking", "fine", "coarse", "flaky", "flakes",
  "black", "white", "ground", "freshly", "fresh", "cracked", "milled",
]);
const WATER_EXTRA = new Set(["water", "cold", "hot", "warm", "lukewarm", "boiling", "tap"]);

function alwaysThere(ingredient) {
  const parts = words(ingredient.name);
  // A "pepper" counted in pieces is the vegetable, not the seasoning.
  const seasoning =
    ingredient.unit !== "piece" &&
    parts.some((w) => SEASONING.has(w)) &&
    parts.every((w) => SEASONING.has(w) || SEASONING_EXTRA.has(w));
  const water = parts.includes("water") && parts.every((w) => WATER_EXTRA.has(w));
  return seasoning || water;
}

const needs = new Map();
for (const recipe of recipes) {
  for (const ingredient of recipe.ingredients) {
    if (alwaysThere(ingredient)) continue;
    let need = needs.get(ingredient.ingredientId);
    if (!need) {
      need = { ingredientId: ingredient.ingredientId, name: ingredient.name, unit: null, amount: 0, dishes: new Set(), withoutAmountIn: new Set() };
      needs.set(ingredient.ingredientId, need);
    }
    need.dishes.add(recipe.title);
    if (ingredient.amount === null || ingredient.unit === null) {
      need.withoutAmountIn.add(recipe.title);
    } else {
      need.unit = ingredient.unit;
      need.amount += (ingredient.amount * GUESTS) / recipe.servings;
    }
  }
}

// 3. Compare with the house and with what is already on the list.
const added = [];
const failed = [];
const enough = [];
const noAmountGiven = [];
const pastItsDate = [];

for (const need of needs.values()) {
  const inHouse = pantry.filter((p) => p.ingredientId === need.ingredientId && p.amount > 0);
  const good = inHouse.filter((p) => p.bestBefore === null || p.bestBefore.slice(0, 10) >= DINNER_DAY);
  for (const p of inHouse) {
    if (!good.includes(p)) pastItsDate.push({ name: p.name, amount: p.amount, unit: p.unit, place: p.place, bestBefore: p.bestBefore });
  }

  const onList = shoppingList.filter(
    (s) =>
      !s.checked &&
      (s.ingredientId === need.ingredientId || (s.ingredientId === null && simplify(s.name) === simplify(need.name))),
  );

  if (need.unit === null) {
    // The recipes only say "to taste" or "to serve", so there is no amount to put on the list.
    noAmountGiven.push({ name: need.name, dishes: [...need.dishes], atHome: good.length > 0, onShoppingList: onList.length > 0 });
    continue;
  }

  const atHome = good.reduce((sum, p) => sum + p.amount, 0);
  const alreadyOnList = onList.reduce((sum, s) => sum + (s.amount !== null && s.unit === need.unit ? s.amount : 0), 0);
  const missing = need.amount - atHome - alreadyOnList;

  const line = {
    name: need.name,
    unit: need.unit,
    needed: tidy(need.amount),
    atHome: tidy(atHome),
    dishes: [...need.dishes],
  };
  if (alreadyOnList > 0) line.alreadyOnList = tidy(alreadyOnList);
  if (onList.some((s) => s.amount === null)) line.alsoOnListWithoutAmount = true;
  if (need.withoutAmountIn.size > 0) line.extraWithoutAmountIn = [...need.withoutAmountIn];

  if (missing <= TINY) {
    enough.push(line);
    continue;
  }

  const amount = Math.ceil(missing - TINY);
  try {
    await tools.addToShoppingList({ ingredientId: need.ingredientId, amount, unit: need.unit });
    added.push({ ...line, added: amount });
  } catch (error) {
    failed.push({ ...line, shouldAdd: amount, error: error.message });
  }
}

return {
  recipes: recipes.map((r) => ({ title: r.title, writtenFor: r.servings, scaledTo: GUESTS })),
  added,
  failed,
  enough,
  noAmountGiven,
  pastItsDateBySaturday: pastItsDate,
};
