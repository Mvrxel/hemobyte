/** Every food always has the same unit, in recipes and in the pantry. */
type Unit = "g" | "ml" | "piece";

interface PlannedMeal {
  /** Date, YYYY-MM-DD. */
  date: string;
  meal: "breakfast" | "lunch" | "dinner";
  /** null when nothing is cooked from a recipe; `note` then says what is planned. */
  recipeId: string | null;
  note: string | null;
  /** Number of people this meal is planned for. */
  servings: number;
}

interface Recipe {
  id: string;
  title: string;
  /** Number of people the ingredient amounts are for. */
  servings: number;
  minutes: number;
  ingredients: { foodId: string; name: string; amount: number; unit: Unit }[];
}

interface PantryItem {
  id: string;
  foodId: string;
  name: string;
  /** What is left in this package. null for basics that are always in the house and not measured. */
  amount: number | null;
  unit: Unit;
  location: "cupboard" | "fridge" | "freezer";
  /** Date, YYYY-MM-DD, or null if not entered. */
  bestBefore: string | null;
}

declare const tools: {
  /** Returns the family's meal plan from one date to another, both included (YYYY-MM-DD), in order of date. */
  getMealPlan(input: { from: string; to: string }): Promise<{ meals: PlannedMeal[] }>;

  /** Returns one recipe with its ingredients. Fails for an unknown id. */
  getRecipe(input: { recipeId: string }): Promise<Recipe>;

  /** Lists all food in the house. A food can be there more than once, one entry per package. */
  listPantry(input: { location?: PantryItem["location"] }): Promise<{ items: PantryItem[] }>;
};
