(now) => {
    // sku, title, shop quantity, price, category, visibility
    const products = [
        ["BR-01", "Hammered silver cuff", 4, 58, "bracelets"],
        ["BR-02", "Beaded bracelet, labradorite", 7, 34, "bracelets"],
        ["BR-03", "Chain bracelet with moon charm", 3, 42, "bracelets"],
        ["BR-05", "Leather wrap bracelet, tan", 0, 28, "bracelets"],
        ["ER-01", "Silver leaf studs", 12, 24, "earrings"],
        ["ER-02", "Drop earrings, sea glass green", 5, 32, "earrings"],
        ["ER-03", "Drop earrings, sea glass blue", 2, 32, "earrings"],
        ["ER-04", "Small gold-filled hoops", 9, 38, "earrings"],
        ["ER-05", "Large gold-filled hoops", 6, 46, "earrings"],
        ["ER-07", "Pressed flower earrings, forget-me-not", 3, 29, "earrings"],
        ["ER-08", "Pressed flower earrings, daisy", 1, 29, "earrings"],
        ["NK-01", "Pebble pendant, sterling silver", 5, 64, "necklaces"],
        ["NK-02", "Initial necklace", 15, 36, "necklaces"],
        ["NK-03", "Freshwater pearl necklace", 2, 78, "necklaces"],
        ["NK-04", "Compass pendant", 4, 55, "necklaces"],
        ["NK-06", "Opal bar necklace", 0, 82, "necklaces"],
        ["NK-07", "Fern locket", 3, 68, "necklaces"],
        ["OT-01", "Gift box with ribbon", 60, 3.5, "other"],
        ["OT-02", "Silver polishing cloth", 41, 4.5, "other"],
        ["RG-01", "Stacking ring, plain", 18, 22, "rings"],
        ["RG-02", "Stacking ring, twisted", 11, 26, "rings"],
        ["RG-03", "Signet ring, oval", 4, 74, "rings"],
        ["RG-04", "Moonstone ring", 2, 66, "rings"],
        ["RG-05", "Garnet ring", 1, 69, "rings"],
        ["RG-06", "Wide band, brushed silver", 5, 59, "rings"],
        ["RG-08", "Birthstone ring", 8, 62, "rings"],
        ["RG-09", "Wave ring", 6, 44, "rings", "hidden"],
    ].map(([sku, title, quantity, price, category, visibility = "published"], i) => ({ id: 3101 + i, sku, title, quantity, price, visibility, category }));
    // sku, title, marketplace quantity, price, end date, views, state
    const listings = [
        ["RG-01", "Plain silver stacking ring, handmade", 18, 24, "2026-08-02", 412],
        ["RG-02", "Twisted stacking ring in sterling silver", 9, 28, "2026-08-02", 377],
        ["RG-03", "Oval signet ring, handmade", 4, 79, "2026-07-11", 195],
        ["RG-04", "Moonstone ring, sterling silver", 3, 69, "2026-07-11", 640],
        ["RG-05", "Garnet ring, sterling silver", 1, 72, "2026-07-28", 288],
        ["RG-06", "Brushed silver wide band ring", 5, 62, "2026-08-14", 131],
        ["ER-01", "Tiny silver leaf stud earrings", 12, 26, "2026-07-19", 903],
        ["ER-02", "Sea glass drop earrings, green", 5, 34, "2026-07-19", 356],
        ["ER-03", "Sea glass drop earrings, blue", 0, 34, "2026-07-19", 518],
        ["ER-04", "Gold-filled hoops, small", 9, 40, "2026-08-21", 267],
        ["ER-05", "Gold-filled hoops, large", 7, 48, "2026-08-21", 240],
        ["ER-07", "Forget-me-not pressed flower earrings", 0, 31, "2026-05-20", 774, "ended"],
        ["ER-07", "Real forget-me-not earrings, pressed flower", 3, 31, "2026-09-20", 86],
        ["ER-08", "Real daisy earrings, pressed flower", 1, 31, "2026-09-20", 64],
        ["NK-01", "Sterling silver pebble pendant", 5, 68, "2026-07-05", 209],
        ["NK-02", "Personalised initial necklace", 25, 39, "2026-08-09", 1120],
        ["NK-03", "Freshwater pearl necklace, handmade", 2, 82, "2026-08-09", 333],
        ["NK-06", "Opal bar necklace, gold-filled", 1, 86, "2026-07-24", 489],
        ["NK-07", "Fern locket necklace", 3, 72, "2026-07-24", 158],
        ["NK-04", "Silver compass pendant", 2, 58, "2026-05-30", 221, "ended"],
        ["BR-01", "Hammered silver cuff bracelet", 4, 62, "2026-08-30", 174],
        ["BR-02", "Labradorite bead bracelet", 6, 36, "2026-08-30", 302],
        ["BR-05", "Tan leather wrap bracelet", 0, 30, "2026-07-02", 97],
        [null, "Custom ring, deposit", 10, 50, "2026-09-01", 145],
        ["BR-04", "Charm bracelet, sun and stars", 2, 45, "2026-08-17", 118],
    ].map(([sku, title, quantity, price, endsOn, views, state = "live"], i) => ({ listingId: "L-" + (884210 + i * 37), sku, title, quantity, price, state, endsOn, views }));
    return {
        listShopProducts({ category } = {}) {
            return products.filter(p => !category || p.category === category);
        },
        listMarketplaceListings({ state } = {}) {
            return listings.filter(l => !state || l.state === state);
        },
    };
}
