const PEOPLE = 10;
const simplify = (text) => text.toLowerCase().replace(/[^a-z]/g, "");

let { recipes } = await tools.searchRecipes({ query: "goulash" });
if (recipes.length === 0) {
  const all = (await tools.searchRecipes({})).recipes;
  recipes = all.filter((r) => /goulash|gulasch|guly[aá]s/i.test(`${r.title} ${r.tags.join(" ")}`));
  if (recipes.length === 0) {
    return { problem: "There is no goulash in the recipe book.", titles: all.map((r) => r.title) };
  }
}

// Best match for "Gran's beef goulash"; "Gran" may be in the title, the tags or the source
const score = (r) => {
  const text = `${r.title} ${r.tags.join(" ")} ${r.source ?? ""}`;
  return (
    (simplify(r.title) === "gransbeefgoulash" ? 10 : 0) +
    (/\bgran(ny|dma|dmother)?\b/i.test(text) ? 2 : 0) +
    (/\bbeef\b/i.test(text) ? 1 : 0) +
    (/goulash/i.test(r.title) ? 1 : 0)
  );
};
const ranked = [...recipes].sort((a, b) => score(b) - score(a));
const recipe = await tools.getRecipe({ recipeId: ranked[0].id });
const factor = PEOPLE / recipe.servings;

// "1 1/2", "1/2", "250" or "0.5", also as a range such as "2-3"
const NUMBER = String.raw`\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:[.,]\d+)?`;
const AMOUNT = new RegExp(String.raw`^(${NUMBER})(?:(\s*(?:-|–|to)\s*)(${NUMBER}))?`);

const parse = (text) =>
  text.split(/\s+/).reduce((sum, part) => {
    const [top, bottom] = part.split("/");
    const value = Number(top.replace(/^([1-9]\d*),(\d{3})$/, "$1$2").replace(",", "."));
    return sum + value / (bottom ? Number(bottom) : 1);
  }, 0);

const scale = (text) => {
  const value = parse(text) * factor;
  return String(value >= 20 ? Math.round(value) : Math.round(value * 100) / 100);
};

// Seasoning stays as it is, but red or bell peppers are a vegetable and are scaled
const isSeasoning = (line) =>
  /\b(pinch(es)?|dash(es)?)\b/i.test(line) ||
  /(?<!-)\bsalt\b(?!-)/i.test(line) ||
  (/\bpepper(corns?)?\b/i.test(line) &&
    /\b(black|white|ground|cayenne|peppercorns?|tsp|teaspoons?|tbsp|tablespoons?)\b/i.test(line) &&
    !/\b(red|green|yellow|orange|bell|sweet|pointed|paste)\b/i.test(line));

const ingredients = recipe.ingredients.map((original) => {
  // Turns signs such as "½" into "1/2"
  const line = original
    .replace(/[¼½¾⅓⅔⅛⅜⅝⅞]/g, (sign) => ` ${sign.normalize("NFKC").replace("⁄", "/")}`)
    .trim();
  const match = line.match(AMOUNT);
  if (!match || isSeasoning(line)) return { original, forTen: original, scaled: false };
  const [whole, from, separator, to] = match;
  const amount = to ? `${scale(from)}${separator}${scale(to)}` : scale(from);
  return { original, forTen: amount + line.slice(whole.length), scaled: true };
});

return {
  recipe: { title: recipe.title, source: recipe.source, writtenForServings: recipe.servings, notes: recipe.notes },
  people: PEOPLE,
  factor: Math.round(factor * 1000) / 1000,
  ingredients,
  otherGoulashRecipes: ranked.slice(1).map((r) => ({ title: r.title, source: r.source })),
};
