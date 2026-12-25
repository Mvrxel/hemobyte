const WEEKDAYS = ["2026-10-12", "2026-10-13", "2026-10-14", "2026-10-15", "2026-10-16"];

const [{ meals }, { items: pantry }] = await Promise.all([
  tools.getMealPlan({ from: WEEKDAYS[0], to: WEEKDAYS[WEEKDAYS.length - 1] }),
  tools.listPantry({}),
]);

const dinners = meals.filter((meal) => meal.meal === "dinner");
const cooked = dinners.filter((meal) => meal.recipeId !== null);

const recipeIds = [...new Set(cooked.map((meal) => meal.recipeId))];
const recipes = new Map(
  await Promise.all(recipeIds.map(async (recipeId) => [recipeId, await tools.getRecipe({ recipeId })]))
);

// What each dinner needs, scaled to the number of people it is planned for.
const foods = new Map();
for (const meal of cooked) {
  const recipe = recipes.get(meal.recipeId);
  for (const { foodId, name, amount, unit } of recipe.ingredients) {
    if (!foods.has(foodId)) foods.set(foodId, { name, unit, uses: [] });
    foods.get(foodId).uses.push({ date: meal.date, amount: (amount * meal.servings) / recipe.servings });
  }
}

const round = (amount) => Math.round(amount * 100) / 100;
const buy = [];
const enoughAtHome = [];
const pastBestBefore = [];

for (const [foodId, { name, unit, uses }] of foods) {
  const entries = pantry.filter((item) => item.foodId === foodId);
  // An amount of null marks a basic that is always in the house.
  if (entries.some((item) => item.amount === null)) {
    enoughAtHome.push(name);
    continue;
  }

  // Use up the packages that expire first, and only while they are still good on the day of the dinner.
  const packages = entries
    .map((item) => ({ left: item.amount, bestBefore: item.bestBefore }))
    .sort((a, b) => (a.bestBefore ?? "9999").localeCompare(b.bestBefore ?? "9999"));
  uses.sort((a, b) => a.date.localeCompare(b.date));

  let missing = 0;
  for (const use of uses) {
    let open = use.amount;
    for (const pack of packages) {
      if (pack.bestBefore !== null && pack.bestBefore < use.date) continue;
      const taken = Math.min(open, pack.left);
      pack.left -= taken;
      open -= taken;
    }
    missing += open;
  }

  if (missing < 1e-6) {
    enoughAtHome.push(name);
    continue;
  }

  const needed = uses.reduce((sum, use) => sum + use.amount, 0);
  buy.push({
    name,
    // Whole pieces, grams and millilitres, rounded up.
    amount: Math.ceil(missing - 1e-6),
    unit,
    neededInTotal: round(needed),
    usedFromHome: round(needed - missing),
  });

  const lastUse = uses[uses.length - 1].date;
  for (const pack of packages) {
    if (pack.bestBefore !== null && pack.bestBefore < lastUse && pack.left > 1e-6) {
      pastBestBefore.push({ name, amount: round(pack.left), unit, bestBefore: pack.bestBefore });
    }
  }
}

buy.sort((a, b) => a.name.localeCompare(b.name));

return {
  shoppingList: buy,
  enoughAtHome,
  atHomeButNotCountedBecausePastBestBeforeWhenNeeded: pastBestBefore,
  dinners: cooked.map((meal) => ({
    date: meal.date,
    recipe: recipes.get(meal.recipeId).title,
    people: meal.servings,
  })),
  dinnersWithoutRecipe: dinners
    .filter((meal) => meal.recipeId === null)
    .map((meal) => ({ date: meal.date, note: meal.note, people: meal.servings })),
  daysWithoutPlannedDinner: WEEKDAYS.filter((date) => !dinners.some((meal) => meal.date === date)),
};
