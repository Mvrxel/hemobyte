interface RecipeSummary {
  id: string;
  title: string;
  /** Number of people the recipe is written for. */
  servings: number;
  tags: string[];
  source: string | null;
}

interface Recipe extends RecipeSummary {
  prepMinutes: number | null;
  cookMinutes: number | null;
  /**
   * One ingredient per line, as typed into the recipe book, for example "250 g flour", "1/2 tsp salt", "1 1/2 l water" or "pepper".
   * If there is an amount, it is at the start of the line, as a whole number, a decimal number or a fraction.
   */
  ingredients: string[];
  steps: string[];
  notes: string | null;
}

declare const tools: {
  /** Searches your recipe book by words in the title or the tags. Leave out `query` to get all recipes. */
  searchRecipes(input: { query?: string }): Promise<{ recipes: RecipeSummary[] }>;

  /** Returns one recipe with its ingredients and steps. */
  getRecipe(input: { recipeId: string }): Promise<Recipe>;
};
