(now) => {
    // Id, name, unit
    const ingredients = [
        ["ing_lamb", "Lamb shoulder", "g"], ["ing_onion", "Onion", "piece"], ["ing_garlic", "Garlic clove", "piece"], ["ing_oliveoil", "Olive oil", "ml"],
        ["ing_apricot", "Dried apricots", "g"], ["ing_tomtin", "Chopped tomatoes, tin", "piece"], ["ing_almond", "Ground almonds", "g"], ["ing_flaked", "Flaked almonds", "g"],
        ["ing_cinnamon", "Cinnamon stick", "piece"], ["ing_cumin", "Ground cumin", "g"], ["ing_stock", "Vegetable stock", "ml"], ["ing_salt", "Salt", "g"], ["ing_pepper", "Black pepper", "g"],
        ["ing_couscous", "Couscous", "g"], ["ing_cucumber", "Cucumber", "piece"], ["ing_lemon", "Lemon", "piece"], ["ing_mint", "Fresh mint", "g"], ["ing_parsley", "Flat parsley", "g"],
        ["ing_feta", "Feta", "g"], ["ing_pome", "Pomegranate", "piece"], ["ing_orange", "Orange", "piece"], ["ing_egg", "Egg", "piece"], ["ing_sugar", "Caster sugar", "g"],
        ["ing_polenta", "Polenta", "g"], ["ing_butter", "Butter", "g"], ["ing_baking", "Baking powder", "g"], ["ing_chickpea", "Chickpeas, tin", "piece"], ["ing_carrot", "Carrot", "piece"],
        ["ing_rice", "Basmati rice", "g"], ["ing_milk", "Milk", "ml"], ["ing_peas", "Frozen peas", "g"], ["ing_flour", "Plain flour", "g"], ["ing_yoghurt", "Greek yoghurt", "g"],
    ];
    const ingredientOf = id => {
        const found = ingredients.filter(i => i[0] === id)[0];
        if (!found) throw new Error("Unknown ingredient: " + id);
        return found;
    };

    // Ingredients of a recipe: id, amount, preparation
    const recipe = (id, title, servings, minutes, tags, lastCookedOn, list, steps) => ({
        id: id, title: title, servings: servings, minutes: minutes, tags: tags, lastCookedOn: lastCookedOn,
        ingredients: list.map(l => ({
            ingredientId: l[0], name: ingredientOf(l[0])[1], amount: l[1], unit: l[1] === null ? null : ingredientOf(l[0])[2], preparation: l[2] || null,
        })),
        steps: steps,
    });
    const recipes = [
        recipe("rec_204", "Lamb tagine with apricots", 5, 150, ["main", "slow"], "2025-11-22", [
            ["ing_lamb", 900, "in large cubes"], ["ing_onion", 2, "sliced"], ["ing_garlic", 4, "crushed"], ["ing_oliveoil", 45], ["ing_apricot", 150], ["ing_tomtin", 1],
            ["ing_cinnamon", 1], ["ing_cumin", 6], ["ing_stock", 400], ["ing_flaked", 40, "toasted"], ["ing_salt", null], ["ing_pepper", null],
        ], ["Brown the lamb in batches.", "Soften onion and garlic, add the spices.", "Add everything else and cook gently for two hours.", "Scatter the almonds on top."]),
        recipe("rec_118", "Chickpea and carrot tagine", 4, 50, ["main", "vegetarian"], "2026-03-04", [
            ["ing_chickpea", 2], ["ing_carrot", 5, "in chunks"], ["ing_onion", 1], ["ing_tomtin", 1], ["ing_cumin", 5], ["ing_oliveoil", 30],
        ], ["Fry the onion with the spices.", "Add the rest and simmer for 35 minutes."]),
        recipe("rec_231", "Couscous salad with feta and mint", 4, 25, ["side", "summer"], "2025-08-10", [
            ["ing_couscous", 250], ["ing_stock", 300, "hot"], ["ing_cucumber", 1, "diced"], ["ing_lemon", 1, "juice and zest"], ["ing_mint", 20, "chopped"], ["ing_parsley", 30, "chopped"],
            ["ing_feta", 200, "crumbled"], ["ing_pome", 1, "seeds"], ["ing_oliveoil", 50], ["ing_salt", null],
        ], ["Pour the stock over the couscous and cover for ten minutes.", "Fluff it up and mix in the rest."]),
        recipe("rec_097", "Orange and almond cake", 10, 75, ["dessert", "gluten free"], "2026-01-11", [
            ["ing_orange", 3], ["ing_egg", 6], ["ing_sugar", 225], ["ing_almond", 250], ["ing_polenta", 50], ["ing_baking", 5],
        ], ["Boil two of the oranges for an hour, then blend them.", "Mix with the rest and bake for 50 minutes at 170 degrees.", "Decorate with slices of the third orange."]),
        recipe("rec_150", "Lemon drizzle cake", 8, 60, ["dessert"], "2026-04-19", [
            ["ing_butter", 200], ["ing_sugar", 200], ["ing_egg", 4], ["ing_flour", 200], ["ing_lemon", 2], ["ing_baking", 8],
        ], ["Cream butter and sugar, beat in the eggs, fold in the flour.", "Bake for 45 minutes and pour the syrup over it while it is warm."]),
        recipe("rec_163", "Pea and mint risotto", 3, 35, ["main", "vegetarian"], null, [
            ["ing_rice", 240], ["ing_peas", 250], ["ing_onion", 1], ["ing_stock", 900], ["ing_mint", 15], ["ing_butter", 40], ["ing_salt", null],
        ], ["Cook the rice slowly in the stock.", "Stir in the peas, the mint and the butter."]),
    ];

    // Ingredient, amount, place, best before
    const pantry = [
        ["ing_onion", 3, "cupboard", null], ["ing_garlic", 5, "cupboard", null], ["ing_oliveoil", 120, "cupboard", "2027-01-31"], ["ing_oliveoil", 500, "cupboard", "2027-08-31"],
        ["ing_apricot", 80, "cupboard", "2026-11-30"], ["ing_tomtin", 4, "cupboard", "2028-02-28"], ["ing_almond", 100, "cupboard", "2026-04-30"], ["ing_almond", 200, "cupboard", "2026-09-30"],
        ["ing_cinnamon", 6, "cupboard", null], ["ing_cumin", 9, "cupboard", "2026-12-31"], ["ing_stock", 1000, "cupboard", "2026-10-15"], ["ing_salt", 700, "cupboard", null], ["ing_pepper", 40, "cupboard", null],
        ["ing_couscous", 180, "cupboard", "2026-07-31"], ["ing_couscous", 500, "cupboard", "2027-03-31"], ["ing_lemon", 1, "fridge", null], ["ing_parsley", 25, "fridge", "2026-05-08"],
        ["ing_feta", 200, "fridge", "2026-05-29"], ["ing_feta", 150, "fridge", "2026-05-03"], ["ing_egg", 4, "fridge", "2026-05-18"], ["ing_egg", 3, "fridge", "2026-05-06"], ["ing_sugar", 640, "cupboard", null],
        ["ing_polenta", 350, "cupboard", "2026-08-31"], ["ing_butter", 180, "fridge", "2026-06-12"], ["ing_baking", 45, "cupboard", "2026-06-30"], ["ing_chickpea", 3, "cupboard", "2028-05-31"],
        ["ing_carrot", 6, "fridge", null], ["ing_rice", 1200, "cupboard", "2027-05-31"], ["ing_milk", 1400, "fridge", "2026-05-11"], ["ing_peas", 600, "freezer", "2027-02-28"],
        ["ing_flour", 900, "cupboard", "2026-12-31"], ["ing_yoghurt", 300, "fridge", "2026-05-14"], ["ing_orange", 1, "cupboard", null],
    ].map((p, i) => ({
        id: "pan_" + (501 + i), ingredientId: p[0], name: ingredientOf(p[0])[1], amount: p[1], unit: ingredientOf(p[0])[2], place: p[2], bestBefore: p[3],
    }));

    const shopping = [
        { id: "shop_881", ingredientId: null, name: "Dishwasher tablets", amount: null, unit: null, checked: false },
        { id: "shop_882", ingredientId: null, name: "Cat litter", amount: null, unit: null, checked: false },
        { id: "shop_879", ingredientId: "ing_milk", name: "Milk", amount: 2000, unit: "ml", checked: true },
    ];

    return {
        searchRecipes({ query }) {
            const words = query.toLowerCase().split(" ").filter(w => w);
            return {
                recipes: recipes.filter(r => words.every(w => r.title.toLowerCase().indexOf(w) >= 0)).map(r => ({
                    id: r.id, title: r.title, servings: r.servings, minutes: r.minutes, tags: r.tags, lastCookedOn: r.lastCookedOn,
                })),
            };
        },
        getRecipe({ recipeId }) {
            const found = recipes.filter(r => r.id === recipeId)[0];
            if (!found) throw new Error("Unknown recipe: " + recipeId);
            return found;
        },
        listPantry() {
            return { items: pantry };
        },
        getShoppingList() {
            return { items: shopping.slice() };
        },
        addToShoppingList({ ingredientId, amount, unit }) {
            const ingredient = ingredientOf(ingredientId);
            if (unit !== ingredient[2]) throw new Error(ingredient[1] + " is counted in " + ingredient[2] + ", not in " + unit);
            if (!(amount > 0)) throw new Error("The amount must be more than 0");
            const item = { id: "shop_" + (880 + shopping.length), ingredientId: ingredientId, name: ingredient[1], amount: amount, unit: unit, checked: false };
            shopping.push(item);
            return item;
        },
    };
}
