(now) => {
    const recipes = [
        {
            id: "rec_014", title: "Gran's beef goulash", servings: 4, tags: ["beef", "stew", "sunday"], source: "Gran's blue notebook",
            prepMinutes: 30, cookMinutes: 150,
            ingredients: [
                "800 g stewing beef",
                "4 onions",
                "2 red peppers",
                "2 cloves of garlic",
                "3 tbsp sweet paprika",
                "1/2 tsp caraway seeds",
                "1 1/2 tbsp tomato purée",
                "1 tin chopped tomatoes (400 g)",
                "750 ml beef stock",
                "600 g potatoes",
                "2 bay leaves",
                "2 tbsp sunflower oil",
                "salt and pepper",
                "soured cream, to serve"
            ],
            steps: [
                "Fry the onions slowly in the oil until golden, about 15 minutes.",
                "Take the pan off the heat and stir in the paprika so it doesn't burn.",
                "Add the beef, garlic, caraway, tomato purée, tomatoes, stock and bay leaves. Simmer for 1 hour 45 minutes.",
                "Add the potatoes and peppers and cook for another 30 minutes."
            ],
            notes: "Even better the next day."
        },
        {
            id: "rec_015", title: "Mushroom goulash", servings: 2, tags: ["vegetarian", "stew"], source: null,
            prepMinutes: 15, cookMinutes: 35,
            ingredients: ["400 g mushrooms", "1 onion", "1 tbsp paprika", "200 ml vegetable stock", "100 ml soured cream", "parsley"],
            steps: ["Fry the mushrooms and onion.", "Add the paprika and stock and simmer for 20 minutes.", "Stir in the soured cream."],
            notes: null
        },
        {
            id: "rec_003", title: "Pancakes", servings: 4, tags: ["breakfast", "kids"], source: null,
            prepMinutes: 5, cookMinutes: 20,
            ingredients: ["250 g plain flour", "500 ml milk", "3 eggs", "pinch of salt", "butter for the pan"],
            steps: ["Whisk everything.", "Leave to rest for 20 minutes.", "Fry in butter."],
            notes: "Eli likes them with lemon."
        },
        {
            id: "rec_007", title: "Fish pie", servings: 6, tags: ["fish", "freezer"], source: "School cookbook",
            prepMinutes: 35, cookMinutes: 40,
            ingredients: ["1 kg potatoes", "600 g mixed fish", "150 g peas", "50 g butter", "50 g flour", "600 ml milk", "100 g cheddar"],
            steps: ["Boil and mash the potatoes.", "Make a white sauce and add the fish and peas.", "Top with mash and cheese and bake at 200 °C."],
            notes: null
        },
        {
            id: "rec_009", title: "Lentil soup", servings: 4, tags: ["vegan", "soup", "freezer"], source: null,
            prepMinutes: 10, cookMinutes: 30,
            ingredients: ["300 g red lentils", "2 carrots", "1 onion", "1.2 l vegetable stock", "1 tsp cumin", "juice of half a lemon"],
            steps: ["Soften the onion and carrots.", "Add everything else and simmer for 25 minutes."],
            notes: null
        },
        {
            id: "rec_011", title: "Banana bread", servings: 10, tags: ["baking", "kids"], source: "Lucy next door",
            prepMinutes: 15, cookMinutes: 60,
            ingredients: ["3 ripe bananas", "225 g self-raising flour", "110 g butter", "150 g brown sugar", "2 eggs", "1/2 tsp cinnamon"],
            steps: ["Mash the bananas and mix with the rest.", "Bake at 170 °C for an hour."],
            notes: "Works with 100 g sugar too."
        },
        {
            id: "rec_018", title: "Beef and ale stew", servings: 6, tags: ["beef", "stew", "winter"], source: null,
            prepMinutes: 25, cookMinutes: 180,
            ingredients: ["1.2 kg stewing beef", "3 carrots", "2 onions", "500 ml dark ale", "400 ml beef stock", "2 tbsp flour"],
            steps: ["Brown the beef.", "Add everything else and cook slowly for 3 hours."],
            notes: null
        },
        {
            id: "rec_021", title: "Apple crumble", servings: 6, tags: ["pudding", "sunday"], source: "Gran's blue notebook",
            prepMinutes: 20, cookMinutes: 40,
            ingredients: ["1 kg cooking apples", "180 g plain flour", "120 g butter", "100 g demerara sugar", "1 tsp cinnamon"],
            steps: ["Slice the apples into a dish.", "Rub the rest together and scatter over the top.", "Bake at 190 °C for 40 minutes."],
            notes: null
        }
    ];

    const summary = r => ({ id: r.id, title: r.title, servings: r.servings, tags: r.tags, source: r.source });

    return {
        searchRecipes({ query } = {}) {
            const words = (query || "").toLowerCase().split(" ").filter(w => w);
            return {
                recipes: recipes.filter(r => {
                    const text = (r.title + " " + r.tags.join(" ")).toLowerCase();
                    return words.every(w => text.indexOf(w) >= 0);
                }).map(summary)
            };
        },
        getRecipe({ recipeId }) {
            const recipe = recipes.filter(r => r.id === recipeId)[0];
            if (!recipe) throw new Error("Recipe not found: " + recipeId);
            return recipe;
        }
    };
}
