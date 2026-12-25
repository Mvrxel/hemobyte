/** "piece" is one whole item, such as an egg, an onion or a tin. An ingredient has the same unit everywhere: in all recipes, in the pantry and on the shopping list. */
type Unit = "g" | "ml" | "piece";

interface RecipeSummary { id: string; title: string; servings: number; minutes: number; tags: string[]; lastCookedOn: string | null }

interface Recipe extends RecipeSummary {
  /** The amounts are for `servings` people. `amount` and `unit` are null where the recipe gives no amount, such as salt to taste. */
  ingredients: { ingredientId: string; name: string; amount: number | null; unit: Unit | null; preparation: string | null }[];
  steps: string[];
}

interface PantryItem {
  id: string;
  ingredientId: string;
  name: string;
  /** What is left in this packet, bottle or bag. The same ingredient can be there more than once. */
  amount: number;
  unit: Unit;
  place: "cupboard" | "fridge" | "freezer";
  /** The last day it is good, such as "2026-05-09". Null if there is no date on it. */
  bestBefore: string | null;
}

interface ShoppingItem { id: string; ingredientId: string | null; name: string; amount: number | null; unit: Unit | null; checked: boolean }

declare const tools: {
  /** Finds the user's own recipes. All words of `query` must occur in the title; upper and lower case are the same. */
  searchRecipes(input: { query: string }): Promise<{ recipes: RecipeSummary[] }>;

  /** Gets a recipe with its ingredients and steps. */
  getRecipe(input: { recipeId: string }): Promise<Recipe>;

  /** Lists everything in the pantry, the fridge and the freezer. */
  listPantry(input: {}): Promise<{ items: PantryItem[] }>;

  /** Gets the shopping list that the family shares. */
  getShoppingList(input: {}): Promise<{ items: ShoppingItem[] }>;

  /** Puts one item on the shopping list. It makes a new line each time, also if the ingredient is already there. */
  addToShoppingList(input: { ingredientId: string; amount: number; unit: Unit }): Promise<ShoppingItem>;
};
