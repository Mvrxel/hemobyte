(now) => {
    const products = [
        {
            id: "P-70112", name: "Apple & Cinnamon Porridge Pot 60 g", categoryId: "cat-218", supplierName: "Glenmore Mills", supplierArticleNumber: "GM-4410", price: 1.1, pageUpdatedAt: "2026-03-02",
            pageText: "Creamy porridge with real apple, ready in three minutes. Just add hot water.\nAllergens: oats, milk.\nMay contain traces of nuts.\nStore in a cool, dry place.",
        },
        {
            id: "P-70118", name: "Berry Granola Gluten Free 350 g", categoryId: "cat-218", supplierName: "Orchard & Vale", supplierArticleNumber: "OV-0932", price: 4.25, pageUpdatedAt: "2026-06-24",
            pageText: "Crunchy buckwheat granola with strawberries and maple syrup. Certified gluten free.\nStore in a cool, dry place. Once opened, use within four weeks.",
        },
        {
            id: "P-70101", name: "Bircher Muesli Swiss Style 750 g", categoryId: "cat-218", supplierName: "Alpenkorn", supplierArticleNumber: "AK-118", price: 3.6, pageUpdatedAt: "2026-07-01",
            pageText: "Fine muesli for soaking overnight, with apple and hazelnuts.\nAllergens: oats, wheat, hazelnuts, milk.\nStore in a cool, dry place.",
        },
        {
            id: "P-70125", name: "Bran Sticks 500 g", categoryId: "cat-218", supplierName: "Glenmore Mills", supplierArticleNumber: "GM-4302", price: 2.15, pageUpdatedAt: "2025-11-18",
            pageText: "High in fibre. Good with milk or yoghurt.\nAllergens: wheat, barley.\nStore in a cool, dry place.",
        },
        {
            id: "P-70103", name: "Cocoa Rice Pops 375 g", categoryId: "cat-218", supplierName: "Glenmore Mills", supplierArticleNumber: "GM-4317", price: 2.4, pageUpdatedAt: "2025-11-18",
            pageText: "Puffed rice with a rich cocoa taste that turns the milk chocolatey.\nAllergens: barley, milk.\nWith vitamin D.",
        },
        {
            id: "P-70102", name: "Corn Flakes 500 g", categoryId: "cat-218", supplierName: "Glenmore Mills", supplierArticleNumber: "GM-4301", price: 1.65, pageUpdatedAt: "2025-11-18",
            pageText: "The classic for the breakfast table, with seven vitamins and iron.\nAllergens: barley.\nStore in a cool, dry place.",
        },
        {
            id: "P-70130", name: "Fruit Muesli 1 kg", categoryId: "cat-218", supplierName: "Orchard & Vale", supplierArticleNumber: "OV-0815", price: 3.95, pageUpdatedAt: "2026-01-09",
            pageText: "A third of this muesli is fruit: raisins, apricots and banana.\nAllergens: oats, wheat.\nMay contain traces of nuts and milk.",
        },
        {
            id: "P-70121", name: "Hazelnut & Chocolate Granola 500 g", categoryId: "cat-218", supplierName: "Orchard & Vale", supplierArticleNumber: "OV-0920", price: 3.8, pageUpdatedAt: "2026-02-12",
            pageText: "Oven-baked granola with whole hazelnuts and dark chocolate.\nAllergens: oats, hazelnuts and milk.\nStore in a cool, dry place.",
        },
        {
            id: "P-70120", name: "Honey & Almond Oat Clusters 500 g", categoryId: "cat-218", supplierName: "Orchard & Vale", supplierArticleNumber: "OV-0918", price: 3.5, pageUpdatedAt: "2026-02-12",
            pageText: "Golden clusters of oats with honey and flaked almonds.\nAllergens: oats, almonds, barley.\nStore in a cool, dry place.",
        },
        {
            id: "P-70107", name: "Honey Hoops 375 g", categoryId: "cat-218", supplierName: "Glenmore Mills", supplierArticleNumber: "GM-4322", price: 2.55, pageUpdatedAt: "2026-03-02",
            pageText: "Crispy hoops with a touch of honey. A favourite with children.\nAllergens: Oats, wheat.\nWith vitamins and iron.",
        },
        {
            id: "P-70133", name: "No Added Sugar Muesli 1 kg", categoryId: "cat-218", supplierName: "Orchard & Vale", supplierArticleNumber: "OV-0817", price: 4.1, pageUpdatedAt: "2026-01-09",
            pageText: "Contains only naturally occurring sugars from the raisins.\nAllergens: wheat, oats, rye, almonds, hazelnuts.\nMay contain traces of milk.",
        },
        {
            id: "P-70110", name: "Porridge Oats 1 kg", categoryId: "cat-218", supplierName: "Glenmore Mills", supplierArticleNumber: "GM-4400", price: 1.35, pageUpdatedAt: "2025-09-30",
            pageText: "Nothing but rolled wholegrain oats.\nAllergens: oats.\nStore in a cool, dry place.",
        },
        {
            id: "P-70136", name: "Protein Crunch Vanilla 400 g", categoryId: "cat-218", supplierName: "Orchard & Vale", supplierArticleNumber: "OV-0951", price: 4.95, pageUpdatedAt: "2026-06-24",
            pageText: "26 g of protein in every 100 g, with natural vanilla.\nAllergens: soya, oats and milk.\nStore in a cool, dry place.",
        },
        {
            id: "P-70122", name: "Seeds & Nuts Granola 500 g", categoryId: "cat-218", supplierName: "Orchard & Vale", supplierArticleNumber: "OV-0924", price: 4.2, pageUpdatedAt: "2025-12-04",
            pageText: "Granola with pumpkin and sesame seeds, sweetened with honey.\nAllergens: oats, sesame, pecans.\nMay contain traces of other nuts.",
        },
        {
            id: "P-71004", name: "All-Butter Shortbread 200 g", categoryId: "cat-221", supplierName: "Kirkton Bakery", supplierArticleNumber: "KB-010", price: 2.2, pageUpdatedAt: "2025-10-21",
            pageText: "Traditional shortbread, baked in Fife.\nAllergens: wheat, milk.",
        },
        {
            id: "P-71009", name: "Ginger Nuts 300 g", categoryId: "cat-221", supplierName: "Kirkton Bakery", supplierArticleNumber: "KB-024", price: 1.2, pageUpdatedAt: "2025-10-21",
            pageText: "Crunchy biscuits with a proper bite of ginger.\nAllergens: wheat.",
        },
        {
            id: "P-71015", name: "Oat & Raisin Cookies 250 g", categoryId: "cat-221", supplierName: "Kirkton Bakery", supplierArticleNumber: "KB-031", price: 1.95, pageUpdatedAt: "2026-04-15",
            pageText: "Soft-baked cookies with plump raisins.\nAllergens: oats, wheat, milk, eggs.",
        },
        {
            id: "P-72002", name: "Hazelnut Spread 400 g", categoryId: "cat-230", supplierName: "Orchard & Vale", supplierArticleNumber: "OV-1203", price: 2.95, pageUpdatedAt: "2026-02-12",
            pageText: "Smooth spread with 20% hazelnuts and no palm oil.\nAllergens: hazelnuts, milk, soya.",
        },
        {
            id: "P-72006", name: "Peanut Butter Crunchy 340 g", categoryId: "cat-230", supplierName: "Orchard & Vale", supplierArticleNumber: "OV-1210", price: 2.45, pageUpdatedAt: "2026-02-12",
            pageText: "Made from roasted peanuts with a pinch of sea salt.\nAllergens: peanuts.",
        },
    ];
    const dataSheets = [
        ["GM-4410", 3, "2026-01-01", "Wholegrain OATS 61%, skimmed MILK powder 16%, sugar, dried apple 6%, cinnamon 0.8%, salt", "Nuts", 381],
        ["OV-0932", 1, "2026-06-01", "Buckwheat flakes 41%, puffed rice 17%, maple syrup, CASHEWS 7%, coconut oil, freeze-dried strawberries 3%, salt", "Other nuts", 446],
        ["GM-4302", 2, "2025-07-01", "WHEAT bran 85%, sugar, BARLEY malt extract, salt, niacin, iron, vitamins (B1, B2, B6, B12)", null, 334],
        ["GM-4317", 5, "2026-05-01", "Rice 62%, sugar, fat-reduced cocoa powder 7%, BARLEY malt extract, salt, vitamin D", null, 387],
        ["GM-4301", 4, "2025-07-01", "Maize 88%, sugar, salt, BARLEY malt extract, iron, vitamins (B1, B2, B3, B6, B9, B12, D)", null, 378],
        ["OV-0815", 6, "2026-06-01", "OATS 34%, WHEAT flakes 24%, raisins 18%, dried apricots 9% (apricots, preservative: SULPHITES), banana chips 6%, sunflower seeds", "Nuts, milk", 362],
        ["OV-0920", 3, "2026-04-01", "OATS 49%, sugar, dark chocolate 11% (cocoa mass, sugar, cocoa butter, emulsifier: SOYA lecithins), HAZELNUTS 8%, rapeseed oil, skimmed MILK powder, salt", "Other nuts", 471],
        ["OV-0918", 2, "2026-01-01", "Wholegrain OATS 56%, sugar, rapeseed oil, honey 5%, flaked ALMONDS 3%, BARLEY malt extract, salt", "Other nuts, milk", 453],
        ["GM-4322", 4, "2026-02-01", "Flour from wholegrain OATS 38%, WHEAT flour 30%, sugar, WHEAT starch, honey 4%, salt, iron, vitamins (B2, B6, B12, D)", null, 384],
        ["OV-0817", 5, "2026-01-01", "OATS 45%, WHEAT flakes 21%, raisins 19%, RYE flakes 8%, HAZELNUTS 2%, ALMONDS 2%", "Milk", 358],
        ["GM-4400", 1, "2024-09-01", "Wholegrain OATS 100%", null, 372],
        ["OV-0951", 2, "2026-06-01", "SOYA protein crisps 34% (SOYA protein isolate, tapioca starch, salt), OATS 28%, MILK protein 12%, sugar, rapeseed oil, natural vanilla flavouring", "Nuts", 412],
        ["OV-0924", 4, "2026-05-01", "OATS 52%, honey 9%, pumpkin seeds 9%, sunflower oil, SESAME seeds 5%, WALNUTS 3%, salt", "Other nuts", 468],
        ["KB-010", 2, "2025-08-01", "WHEAT flour 58%, butter (MILK) 29%, sugar, salt", null, 521],
        ["KB-024", 3, "2025-08-01", "WHEAT flour 56%, sugar, palm oil, ginger 2%, golden syrup, raising agents, salt", "Milk", 459],
        ["KB-031", 1, "2026-04-01", "OATS 27%, WHEAT flour 24%, sugar, butter (MILK) 14%, raisins 11%, EGGS, salt", "Nuts", 447],
        ["OV-1203", 2, "2026-01-01", "Sugar, HAZELNUTS 20%, sunflower oil, skimmed MILK powder 8%, cocoa powder 7%, emulsifier: SOYA lecithins", "Other nuts", 538],
        ["OV-1210", 2, "2026-01-01", "Roasted PEANUTS 96%, rapeseed oil, sea salt", "Nuts", 601],
    ].map(([supplierArticleNumber, version, validFrom, ingredients, traces, energyKcal]) => ({ supplierArticleNumber, version, validFrom, ingredients, traces, energyKcal }));
    const categories = [
        ["cat-218", "Muesli & Cereals"],
        ["cat-221", "Biscuits"],
        ["cat-230", "Spreads"],
    ].map(([id, name]) => ({ id, name, productCount: products.filter(p => p.categoryId === id).length }));
    return {
        listCategories() {
            return categories;
        },
        listProducts({ categoryId, page = 1 }) {
            if (!categories.some(c => c.id === categoryId)) throw new Error("Unknown category: " + categoryId);
            const found = products.filter(p => p.categoryId === categoryId);
            return { products: found.slice((page - 1) * 10, page * 10), nextPage: page * 10 < found.length ? page + 1 : null };
        },
        getDataSheet({ supplierArticleNumber }) {
            return dataSheets.find(s => s.supplierArticleNumber === supplierArticleNumber) || null;
        },
    };
}
