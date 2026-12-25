(now) => {
    const lots = [
        ["Black beans 15 oz", "cans", 64, "can", "2027-08-31", "A1", "2025-09-06", "Kroger Main St"],
        ["Tomato soup", "cans", 0, "can", "2026-02-20", "A1", "2025-09-06", "Kroger Main St"],
        ["Peanut butter 16 oz", "dry goods", 18, "jar", "2026-02-27", "B3", "2025-09-13", "First Lutheran"],
        ["Dish soap", "household", 22, "bottle", null, "E1", "2025-09-13", null],
        ["Spaghetti 1 lb", "dry goods", 85, "pack", "2027-05-14", "B1", "2025-09-20", "Food drive Lincoln High"],
        ["Chicken noodle soup", "cans", 41, "can", "2026-11-02", "A2", "2025-09-20", "Food drive Lincoln High"],
        ["Oatmeal packets, box of 10", "breakfast", 12, "box", "2026-01-31", "C1", "2025-10-04", null],
        ["Green beans 14.5 oz", "cans", 97, "can", "2028-01-15", "A3", "2025-10-04", "Kroger Main St"],
        ["Infant formula 12.4 oz", "baby", 6, "can", "2026-02-24", "D1", "2025-10-11", "St. Vincent"],
        ["Diapers size 3", "baby", 14, "pack", null, "D2", "2025-10-11", "St. Vincent"],
        ["Rice 2 lb", "dry goods", 52, "bag", "2027-03-01", "B1", "2025-10-18", "Patel Market"],
        ["Tuna in water", "cans", 73, "can", "2028-06-30", "A2", "2025-10-18", "Patel Market"],
        ["Corn flakes 18 oz", "breakfast", 27, "box", "2026-03-19", "C1", "2025-11-01", "Kroger Main St"],
        ["Pancake mix", "breakfast", 9, "box", "2026-02-13", "C2", "2025-11-01", null],
        ["Apple juice 64 oz", "drinks", 16, "bottle", "2026-04-22", "C4", "2025-11-08", "Miller Orchards"],
        ["Baby food pears, 4 oz", "baby", 48, "jar", "2026-06-05", "D1", "2025-11-08", "First Lutheran"],
        ["Canned pumpkin", "cans", 33, "can", "2027-12-01", "A4", "2025-11-15", "Kroger Main St"],
        ["Cranberry sauce", "cans", 11, "can", "2027-02-10", "A4", "2025-11-22", null],
        ["Stuffing mix", "dry goods", 0, "box", "2026-01-15", "B2", "2025-11-22", "Kroger Main St"],
        ["Shelf-stable milk 32 oz", "drinks", 30, "carton", "2026-02-18", "C4", "2025-11-29", "Dairy Barn"],
        ["Crackers 16 oz", "dry goods", 24, "box", "2026-02-18", "B2", "2025-11-29", "First Lutheran"],
        ["Lentils 1 lb", "dry goods", 38, "bag", "2027-09-09", "B1", "2025-12-06", "Patel Market"],
        ["Toothpaste", "household", 40, "tube", "2027-04-30", "E1", "2025-12-06", "Dr. Hanley Dental"],
        ["Hot cocoa mix", "drinks", 19, "box", "2026-08-08", "C3", "2025-12-13", "Rotary Club"],
        ["Fruit cups peach, 4-pack", "cans", 21, "pack", "2026-03-06", "A5", "2025-12-13", "Rotary Club"],
        ["Granola bars, box of 6", "breakfast", 35, "box", "2026-02-28", "C2", "2025-12-20", "Rotary Club"],
        ["Mac and cheese", "dry goods", 110, "box", "2026-10-25", "B2", "2025-12-20", "Food drive City Hall"],
        ["Paper towels", "household", 17, "roll", null, "E2", "2025-12-20", "Food drive City Hall"],
        ["Chili with beans", "cans", 58, "can", "2027-07-19", "A2", "2026-01-03", "Food drive City Hall"],
        ["Cooking oil 48 oz", "dry goods", 13, "bottle", "2026-09-30", "B3", "2026-01-03", null],
        ["Eggs, dozen", "chilled", 8, "carton", "2026-02-06", "Fridge 1", "2026-01-17", "Dairy Barn"],
        ["Yogurt vanilla 32 oz", "chilled", 15, "tub", "2026-02-11", "Fridge 1", "2026-01-24", "Dairy Barn"],
        ["Cheddar 8 oz", "chilled", 26, "block", "2026-03-24", "Fridge 2", "2026-01-24", "Dairy Barn"],
        ["Carrots 2 lb", "chilled", 20, "bag", null, "Fridge 2", "2026-01-31", "Miller Orchards"],
        ["Butter 1 lb", "chilled", 10, "pack", "2026-04-11", "Fridge 1", "2026-01-31", "Dairy Barn"],
        ["Tortillas, 10 pack", "dry goods", 23, "pack", "2026-02-15", "B2", "2026-02-07", "Patel Market"],
        ["Eggs, dozen", "chilled", 24, "carton", "2026-02-25", "Fridge 1", "2026-02-07", "Dairy Barn"],
        ["Orange juice 52 oz", "chilled", 0, "bottle", "2026-02-19", "Fridge 2", "2026-02-07", "Kroger Main St"],
    ].map(([product, category, quantity, unit, bestBefore, shelf, receivedOn, donor], i) => ({ id: "LOT-" + (1204 + i), product, category, quantity, unit, bestBefore, shelf, receivedOn, donor }));

    return {
        listStock({ category }) {
            return lots.filter(l => !category || l.category === category).map(l => ({ ...l }));
        },
    };
}
