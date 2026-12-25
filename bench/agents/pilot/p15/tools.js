(now) => {
    const foods = {
        spaghetti: ["Spaghetti", "g"],
        beef: ["Minced beef", "g"],
        onion: ["Onion", "piece"],
        garlic: ["Garlic clove", "piece"],
        tomatoes: ["Chopped tomatoes", "g"],
        carrot: ["Carrot", "piece"],
        parmesan: ["Parmesan", "g"],
        oil: ["Olive oil", "ml"],
        salt: ["Salt", "g"],
        rice: ["Basmati rice", "g"],
        coconut: ["Coconut milk", "ml"],
        pepper: ["Bell pepper", "piece"],
        chickpeas: ["Chickpeas", "g"],
        curry: ["Curry powder", "g"],
        potato: ["Potatoes", "g"],
        leek: ["Leek", "piece"],
        stock: ["Vegetable stock", "ml"],
        cream: ["Cream", "ml"],
        butter: ["Butter", "g"],
        flour: ["Flour", "g"],
        yeast: ["Dry yeast", "g"],
        mozzarella: ["Mozzarella", "g"],
        egg: ["Egg", "piece"],
        milk: ["Milk", "ml"],
        oats: ["Oats", "g"],
        jam: ["Strawberry jam", "g"],
        peas: ["Frozen peas", "g"],
    };

    const meals = [
        ["2026-10-10", "dinner", null, "Takeaway with the Millers", 4],
        ["2026-10-11", "dinner", null, "Out for Ben's birthday", 4],
        ["2026-10-12", "dinner", "rec_201", null, 4],
        ["2026-10-13", "lunch", null, "Leftover bolognese", 1],
        ["2026-10-13", "dinner", "rec_214", null, 4],
        ["2026-10-14", "dinner", null, "Dinner at Grandma's", 4],
        ["2026-10-15", "lunch", "rec_187", null, 2],
        ["2026-10-15", "dinner", "rec_233", "Uncle Rob and Kate are coming", 6],
        ["2026-10-16", "dinner", "rec_209", null, 4],
        ["2026-10-17", "dinner", "rec_187", null, 4],
    ].map(([date, meal, recipeId, note, servings]) => ({ date, meal, recipeId, note, servings }));

    const recipes = [
        ["rec_187", "Omelette", 2, 15, [["egg", 4], ["milk", 40], ["butter", 10], ["salt", 2]]],
        ["rec_201", "Spaghetti bolognese", 4, 50, [
            ["spaghetti", 500], ["beef", 400], ["onion", 2], ["garlic", 2], ["tomatoes", 800],
            ["carrot", 2], ["parmesan", 60], ["oil", 30], ["salt", 5],
        ]],
        ["rec_209", "Homemade pizza", 4, 90, [
            ["flour", 500], ["yeast", 7], ["tomatoes", 400], ["mozzarella", 250], ["pepper", 1],
            ["parmesan", 40], ["oil", 30], ["salt", 10],
        ]],
        ["rec_214", "Vegetable curry with rice", 2, 35, [
            ["rice", 150], ["coconut", 200], ["chickpeas", 200], ["carrot", 2], ["pepper", 1],
            ["onion", 1], ["garlic", 1], ["curry", 10], ["oil", 15], ["salt", 3],
        ]],
        ["rec_233", "Potato and leek soup", 4, 40, [
            ["potato", 600], ["leek", 2], ["onion", 2], ["stock", 1000], ["cream", 200],
            ["butter", 20], ["salt", 4],
        ]],
    ].map(([id, title, servings, minutes, ingredients]) => ({
        id, title, servings, minutes,
        ingredients: ingredients.map(([key, amount]) => ({ foodId: "food_" + key, name: foods[key][0], amount, unit: foods[key][1] })),
    }));

    const pantry = [
        ["spaghetti", 250, "cupboard", "2027-08-31"],
        ["spaghetti", 150, "cupboard", "2027-03-31"],
        ["rice", 1000, "cupboard", "2027-11-30"],
        ["flour", 350, "cupboard", "2027-02-28"],
        ["oats", 400, "cupboard", "2027-01-31"],
        ["tomatoes", 400, "cupboard", "2028-05-31"],
        ["tomatoes", 400, "cupboard", "2028-05-31"],
        ["chickpeas", 240, "cupboard", "2028-01-31"],
        ["coconut", 400, "cupboard", "2027-09-30"],
        ["stock", 500, "cupboard", "2027-04-30"],
        ["yeast", 14, "cupboard", "2027-06-30"],
        ["curry", 35, "cupboard", null],
        ["salt", null, "cupboard", null],
        ["oil", null, "cupboard", null],
        ["potato", 2000, "cupboard", null],
        ["onion", 3, "cupboard", null],
        ["garlic", 6, "cupboard", null],
        ["carrot", 2, "fridge", null],
        ["parmesan", 120, "fridge", "2026-11-20"],
        ["butter", 180, "fridge", "2026-11-08"],
        ["egg", 8, "fridge", "2026-10-24"],
        ["milk", 700, "fridge", "2026-10-17"],
        ["jam", 210, "fridge", null],
        ["peas", 450, "freezer", "2027-07-31"],
    ].map(([key, amount, location, bestBefore], index) => ({
        id: "item_" + (61 + index), foodId: "food_" + key, name: foods[key][0], amount, unit: foods[key][1], location, bestBefore,
    }));

    return {
        getMealPlan({ from, to }) {
            if (!from || !to) throw new Error("from and to are required");
            const first = from.slice(0, 10);
            const last = to.slice(0, 10);
            return { meals: meals.filter(m => m.date >= first && m.date <= last) };
        },
        getRecipe({ recipeId }) {
            const recipe = recipes.find(r => r.id === recipeId);
            if (!recipe) throw new Error("Recipe not found: " + recipeId);
            return recipe;
        },
        listPantry({ location } = {}) {
            return { items: pantry.filter(i => !location || i.location === location) };
        },
    };
}
