(now) => {
    const purchases = [
        ["Voltmart", "Heated throw, grey", 49.99, "Helen", "2026-01-03", null, "in_transit"],
        ["Larkfield Home", "Velvet cushion, set of 2", 26, "Helen", "2026-01-02", "2026-01-05", "delivered"],
        ["Voltmart", "Wireless headphones", 79, "Callum", "2025-12-22", "2025-12-24", "delivered"],
        ["Marigold Toys", "Doll's house with furniture", 74, "Helen", "2025-12-21", "2025-12-23", "delivered"],
        ["Tannery Row", "Leather wallet, brown", 48, "Helen", "2025-12-19", "2025-12-27", "delivered"],
        ["Fernhill Kids", "Party dress, age 6", 28, "Helen", "2025-12-16", "2025-12-19", "returned"],
        ["Tannery Row", "Leather belt, 34 inch", 35, "Neil", "2025-12-12", "2025-12-17", "delivered"],
        ["Brook & Page", "The Atlas of British Birds", 30, "Neil", "2025-12-11", "2025-12-15", "delivered"],
        ["Brook & Page", "The Salt Path, paperback", 9.99, "Neil", "2025-12-11", "2025-12-15", "delivered"],
        ["Pixel Attic", "Retro games console", 89.99, "Callum", "2025-12-10", "2025-12-13", "delivered"],
        ["Stride Sports", "Shin pads, junior", 12.5, "Neil", "2025-12-08", "2025-12-11", "delivered"],
        ["Fernhill Kids", "Winter coat, age 9", 45, "Helen", "2025-12-05", "2025-12-10", "delivered"],
        ["Voltmart", "Four-slice toaster", 39.99, "Neil", "2025-12-02", "2025-12-04", "delivered"],
        ["Voltmart", "HDMI cable, 2 m", 8.99, "Callum", "2025-12-02", "2025-12-04", "delivered"],
        ["Marigold Toys", "Wooden train set", 37.95, "Helen", "2025-11-30", "2025-12-03", "delivered"],
        ["Marigold Toys", "Jigsaw, 500 pieces", 14.5, "Helen", "2025-11-30", "2025-12-03", "delivered"],
        ["Larkfield Home", "Table lamp, brass", 42.5, "Helen", "2025-11-28", "2025-12-03", "delivered"],
        ["The Print Nook", "Photo calendar 2026", 24, "Helen", "2025-11-25", "2025-12-02", "delivered"],
        ["Stride Sports", "Running shoes, size 5", 64.99, "Callum", "2025-11-21", "2025-11-25", "delivered"],
        ["Stride Sports", "Swimming goggles", 18, "Neil", "2025-11-19", null, "cancelled"],
        ["Fernhill Kids", "Pyjamas, pack of 2, age 6", 22, "Helen", "2025-11-14", "2025-11-18", "delivered"],
        ["Larkfield Home", "Duvet cover, king size", 55, "Helen", "2025-11-09", "2025-11-14", "delivered"],
        ["Larkfield Home", "Wool rug, 120 x 170 cm", 110, "Helen", "2025-10-20", "2025-10-29", "delivered"],
        ["Voltmart", "Kettle, 1.7 litres", 34.99, "Neil", "2025-10-11", "2025-10-13", "delivered"],
        ["Brook & Page", "School atlas", 16.99, "Helen", "2025-09-06", "2025-09-10", "delivered"],
    ].map(([shop, item, price, boughtBy, orderedOn, deliveredOn, status], i) => ({ id: "pur_" + (7125 - i), shop, item, price, boughtBy, orderedOn, deliveredOn, status }));
    const offer = (orderedFrom, orderedTo, returnUntil) => ({ orderedFrom, orderedTo, returnUntil });
    const policies = [
        ["Brook & Page", 30, "delivery", null, "paid_by_customer"],
        ["Fernhill Kids", 28, "delivery", null, "free"],
        ["Larkfield Home", 60, "delivery", null, "paid_by_customer"],
        ["Marigold Toys", 30, "delivery", offer("2025-11-01", "2025-12-20", "2026-01-18"), "free"],
        ["Pixel Attic", 14, "delivery", offer("2025-11-01", "2025-12-25", "2026-01-11"), "paid_by_customer"],
        ["Stride Sports", 30, "order", offer("2025-11-17", "2025-12-24", "2026-01-31"), "free"],
        ["Tannery Row", 14, "delivery", null, "paid_by_customer"],
        ["The Print Nook", null, "delivery", null, "paid_by_customer"],
        ["Voltmart", 30, "order", offer("2025-11-10", "2025-12-24", "2026-01-15"), "free"],
    ].map(([shop, days, countedFrom, christmasOffer, returnPostage]) => ({ shop, days, countedFrom, christmasOffer, returnPostage }));
    return {
        listPurchases({ orderedSince, boughtBy } = {}) {
            return purchases.filter(p => (!orderedSince || p.orderedOn >= orderedSince) && (!boughtBy || p.boughtBy === boughtBy));
        },
        getReturnPolicy({ shop }) {
            const policy = policies.find(p => p.shop === shop);
            if (!policy) throw new Error("No return rules known for shop: " + shop);
            return policy;
        },
    };
}
