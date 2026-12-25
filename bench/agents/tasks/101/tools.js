(now) => {
    // label, contents, side, stack, level, kg, fragile, by, packed, removed, note
    const rows = [
        ["Kitchen 1", ["Dinner plates (12)", "soup bowls", "gravy boat"], "left", 1, 1, 14.5, true, "Karin", "2025-08-09", null, null],
        ["Kitchen 2", ["Baking tins", "rolling pin", "cookie cutters", "kitchen scales"], "left", 1, 2, 7.2, false, "Karin", "2025-08-09", null, null],
        ["Kitchen 3", ["Wine glasses", "champagne glasses", "decanter"], "left", 1, 3, 6, true, "Karin", "2025-08-09", null, "This side up!"],
        ["Kitchen 4", ["Fondue pot", "Raclette grill Tefal", "extension cord"], "left", 2, 2, 8.4, false, "Karin", "2025-08-10", null, null],
        ["Kitchen 5", ["Pasta machine", "food processor", "waffle iron"], "left", 2, 1, 11.8, false, "Jonas", "2025-08-10", null, null],
        ["Books A–F", ["Paperbacks", "travel guides"], "back", 1, 1, 18, false, "Jonas", "2025-08-10", null, null],
        ["Books G–M", ["Paperbacks", "cookbooks"], "back", 1, 2, 17.5, false, "Jonas", "2025-08-10", null, null],
        ["Books N–Z", ["Paperbacks", "atlases", "dictionaries"], "back", 2, 1, 19.1, false, "Jonas", "2025-08-10", null, null],
        ["Kids' books", ["Picture books", "comics", "school yearbooks"], "back", 2, 2, 12.3, false, "Mia", "2025-08-11", null, null],
        ["Office", ["Tax papers 2016–2020", "hole punch", "old laptop"], "back", 3, 1, 15, false, "Karin", "2025-08-11", null, "Keep until 2031"],
        ["Winter 1", ["Snow boots Mia", "snow boots Paul", "gloves", "scarves"], "right", 1, 1, 6.6, false, "Karin", "2025-08-11", null, null],
        ["Winter 2", ["Ski boots Jonas 27.5", "ski boots Karin 25.5", "boot bag"], "right", 1, 2, 9.3, false, "Jonas", "2025-08-11", null, null],
        ["Winter 3", ["Ski helmets", "goggles", "thermal underwear"], "right", 1, 3, 5.1, false, "Jonas", "2025-08-11", null, null],
        ["Paul old sports", ["Football boots", "ski boots Paul 24 (too small)", "shin pads"], null, null, null, 6.2, false, "Paul", "2025-08-12", "2026-03-14", "Sold at the school flea market"],
        ["Garden", ["Hose fittings", "lanterns", "table cloth clips"], "right", 2, 1, 7.9, false, "Jonas", "2025-08-12", null, null],
        ["Tools", ["Cordless drill", "sanding paper", "wall plugs", "spirit level"], "right", 2, 2, 13.4, false, "Jonas", "2025-08-12", null, null],
        ["Living room 1", ["Picture frames", "vases", "candlesticks"], "left", 3, 2, 9, true, "Karin", "2025-08-12", null, null],
        ["Living room 2", ["Cushions", "blankets"], "left", 3, 3, 4.2, false, "Karin", "2025-08-12", null, null],
        ["Living room 3", ["Record player", "records (approx. 60)"], "left", 3, 1, 16.7, true, "Jonas", "2025-08-12", null, null],
        ["Christmas", ["Tree stand", "baubles", "fairy lights", "nativity set"], null, null, null, 8.8, true, "Karin", "2025-08-13", "2026-11-28", "At home since the first Advent"],
        ["Easter / birthdays", ["Egg baskets", "bunting", "paper lanterns"], "left", 4, 3, 2.9, false, "Mia", "2025-08-13", null, null],
        ["Bathroom", ["Towels", "shower curtain", "hair dryer (spare)"], "left", 4, 1, 7.5, false, "Karin", "2025-08-13", null, null],
        ["Bedding", ["Winter duvets", "guest pillows"], "left", 4, 2, 6.3, false, "Karin", "2025-08-13", null, null],
        ["Mia room 1", ["Playmobil", "wooden railway"], "back", 3, 2, 10.4, false, "Mia", "2025-08-14", null, null],
        ["Mia room 2", ["Soft toys", "dolls' house furniture"], "back", 4, 2, 4.8, false, "Mia", "2025-08-14", null, null],
        ["Paul room 1", ["Lego", "marble run"], "back", 4, 1, 12.9, false, "Paul", "2025-08-14", null, null],
        ["Paul room 2", ["Microscope", "globe", "model planes"], "back", 5, 2, 7.7, true, "Paul", "2025-08-14", null, null],
        ["Kitchen rest", ["Tupperware", "tea towels", "raclette pans (8) and scrapers", "corkscrew"], "right", 3, 3, 5.6, false, "Paul", "2025-08-15", null, null],
        ["Camping", ["Sleeping bags", "gas stove", "headlamps"], "right", 3, 1, 11, false, "Jonas", "2025-08-15", null, null],
        ["Beach", ["Snorkels", "beach towels", "inflatable boat"], "right", 3, 2, 9.7, false, "Mia", "2025-08-15", null, null],
        ["Kids sports", ["Ice skates Mia", "Ski boots Mia 23.5", "roller skates", "ski boots Paul 26 (new)"], "right", 4, 1, 10.2, false, "Mia", "2025-08-16", null, null],
        ["Cables", ["Monitor cables", "router", "chargers"], "back", 5, 1, 5.4, false, "Jonas", "2025-08-16", null, null],
        ["Photos", ["Photo albums 1998–2012", "negatives"], "back", 5, 3, 8.1, false, "Karin", "2025-08-16", null, "Not next to the outside wall"],
        ["Curtains", ["Curtains living room", "curtain rails"], "right", 4, 2, null, false, "Karin", "2025-08-16", null, null],
        ["Misc hallway", ["Umbrellas", "shoe polish", "key hooks", "dog lead"], "right", 5, 1, null, false, "Jonas", "2025-08-17", null, null],
        ["Misc last day", ["Light bulbs", "vacuum bags", "doormat", "board games"], "right", 5, 2, null, false, "Jonas", "2025-08-17", null, null],
    ];
    const boxes = rows.map((r, i) => ({
        number: i + 1,
        label: r[0],
        contents: r[1],
        place: r[2] ? { side: r[2], stack: r[3], level: r[4] } : null,
        weightKg: r[5],
        fragile: r[6],
        packedBy: r[7],
        packedOn: r[8],
        removedOn: r[9],
        note: r[10],
    }));

    return {
        listBoxes() {
            return {
                unit: "B-217",
                site: "Lagerhaus Kriens",
                boxes: boxes.map(b => ({ ...b, contents: [...b.contents], place: b.place && { ...b.place } })),
            };
        },
    };
}
