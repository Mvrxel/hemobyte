(now) => {
    // Day, crop, variety, bed, amount, unit, note
    const rows = [
        ["2025-05-24", "Lettuce", "Lollo Rosso", "Bed 1", 420, "g", null],
        ["2025-06-07", "Lettuce", "Lollo Rosso", "Bed 1", 610, "g", null],
        ["2025-06-14", "Broad beans", "Aquadulce", "Bed 3", 1.8, "kg", null],
        ["2025-06-21", "Broad beans", "Aquadulce", "Bed 3", 2.3, "kg", "blackfly on the tops"],
        ["2025-06-28", "Potatoes", "Charlotte", "Bed 4", 4.2, "kg", null],
        ["2025-07-05", "Courgettes", null, "Bed 2", 850, "g", "first two"],
        ["2025-07-12", "Potatoes", "Charlotte", "Bed 4", 6.6, "kg", null],
        ["2025-07-13", "Courgettes", null, "Bed 2", 2.4, "kg", null],
        ["2025-07-20", "Courgettes", null, "Bed 2", 3.1, "kg", "gave half to Maureen"],
        ["2025-07-27", "Runner beans", "Scarlet Emperor", "Bed 5", 900, "g", null],
        ["2025-08-02", "Tomatoes", "Gardener's Delight", "Greenhouse", 750, "g", null],
        ["2025-08-03", "Courgettes", null, "Bed 2", 4.2, "kg", null],
        ["2025-08-09", "Runner beans", "Scarlet Emperor", "Bed 5", 1.7, "kg", null],
        ["2025-08-16", "Tomatoes", "Gardener's Delight", "Greenhouse", 1.9, "kg", null],
        ["2025-08-17", "Onions", "Sturon", "Bed 6", 7.4, "kg", "lifted and dried"],
        ["2025-08-23", "Courgettes", null, "Bed 2", 2.65, "kg", null],
        ["2025-08-24", "Runner beans", "Scarlet Emperor", "Bed 5", 1.35, "kg", null],
        ["2025-08-30", "Tomatoes", "Marmande", "Greenhouse", 2.2, "kg", null],
        ["2025-09-06", "Potatoes", "King Edward", "Bed 4", 11.3, "kg", null],
        ["2025-09-13", "Tomatoes", "Marmande", "Greenhouse", 1.15, "kg", "blight, pulled the rest"],
        ["2025-09-28", "Carrots", "Autumn King", "Bed 1", 2.7, "kg", null],
        ["2025-10-11", "Squash", "Crown Prince", "Bed 2", 6.9, "kg", "three fruits"],
        ["2025-10-18", "Carrots", "Autumn King", "Bed 1", 3.4, "kg", null],
        ["2025-12-20", "Leeks", "Musselburgh", "Bed 3", 1.6, "kg", null],
        ["2025-12-23", "Parsnips", null, "Bed 6", 2.1, "kg", "for Christmas dinner"],

        ["2026-01-17", "Leeks", "Musselburgh", "Bed 3", 2.2, "kg", null],
        ["2026-02-14", "Leeks", "Musselburgh", "Bed 3", 1.3, "kg", "last of them"],
        ["2026-05-16", "Lettuce", "Little Gem", "Bed 5", 380, "g", null],
        ["2026-05-30", "Lettuce", "Little Gem", "Bed 5", 540, "g", null],
        ["2026-06-13", "Lettuce", "Lollo Rosso", "Bed 5", 460, "g", "starting to bolt"],
        ["2026-06-20", "Broad beans", "Aquadulce", "Bed 2", 1.4, "kg", null],
        ["2026-06-27", "Potatoes", "Charlotte", "Bed 1", 3.7, "kg", null],
        ["2026-06-28", "Courgettes", "Defender", "Bed 3", 700, "g", null],
        ["2026-07-04", "Courgettes", "Defender", "Bed 3", 2.9, "kg", null],
        ["2026-07-11", "Tomatoes", "Sungold", "Greenhouse", 650, "g", "earliest ever"],
        ["2026-07-12", "Courgettes", "Defender", "Bed 3", 3.8, "kg", null],
        ["2026-07-18", "Potatoes", "Charlotte", "Bed 1", 5.1, "kg", null],
        ["2026-07-19", "Runner beans", "Scarlet Emperor", "Bed 4", 1.1, "kg", null],
        ["2026-07-25", "Tomatoes", "Sungold", "Greenhouse", 2.3, "kg", null],
        ["2026-07-26", "Courgettes", "Defender", "Bed 3", 4.6, "kg", null],
        ["2026-08-01", "Runner beans", "Scarlet Emperor", "Bed 4", 2.6, "kg", null],
        ["2026-08-08", "Tomatoes", "Marmande", "Greenhouse", 4.15, "kg", null],
        ["2026-08-09", "Courgettes", "Defender", "Bed 3", 3.7, "kg", "one was a marrow, 1.9 kg"],
        ["2026-08-15", "Onions", "Sturon", "Bed 2", 5.2, "kg", null],
        ["2026-08-16", "Runner beans", "Scarlet Emperor", "Bed 4", 2.05, "kg", null],
        ["2026-08-22", "Tomatoes", "Marmande", "Greenhouse", 5.4, "kg", "made sauce"],
        ["2026-08-30", "Sweetcorn", "Swift", "Bed 6", 2.8, "kg", "11 cobs"],
        ["2026-09-05", "Tomatoes", "Sungold", "Greenhouse", 1.7, "kg", null],
        ["2026-09-12", "Potatoes", "King Edward", "Bed 1", 8.8, "kg", "dry summer"],
        ["2026-09-19", "Runner beans", "Scarlet Emperor", "Bed 4", 850, "g", null],
        ["2026-09-26", "Carrots", "Autumn King", "Bed 5", 3.9, "kg", null],
        ["2026-10-10", "Squash", "Crown Prince", "Bed 3", 9.9, "kg", "five fruits"],
        ["2026-10-17", "Carrots", "Autumn King", "Bed 5", 4.6, "kg", null],
        ["2026-10-24", "Beetroot", "Boltardy", "Bed 6", 1.7, "kg", null],
    ];
    const harvests = rows.map((r, i) => ({
        id: "hv_" + (1201 + i), date: r[0], crop: r[1], variety: r[2], bed: r[3], amount: r[4], unit: r[5], note: r[6],
    }));

    return {
        listHarvests({ year }) {
            return { harvests: harvests.filter(h => h.date.slice(0, 4) === String(year)) };
        },
    };
}
