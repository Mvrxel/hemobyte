(now) => {
    const customers = [
        ["Aoife Hennessy", null, "Bandon", "+353 20 910 0112", "aoife.hennessy@example.com", 2021, null],
        ["Fergus Daly", null, "Kinsale", "+353 20 910 0125", "fergus.daly@example.com", 2023, "Deliver by the back lane, the front steps are too steep."],
        ["Maeve Linehan", "Pier Road Guesthouse", "Kinsale", "+353 20 910 0131", "stay@pierroad.example", 2022, "Pays by bank transfer, always prompt."],
        ["Dermot Cashman", "Compass Café", "Kinsale", "+353 20 910 0148", "dermot@compasscafe.example", 2024, "Wants everything oiled, no lacquer."],
        ["Orla Twomey", "Salt & Loaf", "Kinsale", "+353 20 910 0153", "orla@saltandloaf.example", 2025, "Café on the corner of Main Street, closed Mondays."],
        ["Siobhán Crowley", "The Blue Door Café", "Clonakilty", "+353 20 910 0166", "hello@bluedoor.example", 2024, null],
        ["Pat Moynihan", null, "Skibbereen", "+353 20 910 0170", null, 2019, "No email, ring after six."],
        ["Eimear Walsh", "Walsh Dental", "Cork", "+353 20 910 0184", "reception@walshdental.example", 2023, "Waiting room furniture."],
        ["Gerard O'Mahony", null, "Bantry", "+353 20 910 0199", "ger.omahony@example.net", 2020, null],
        ["Niamh Buckley", "Buckley & Lane Architects", "Cork", "+353 20 910 0206", "niamh@buckleylane.example", 2021, "Sends clients our way."],
        ["Tadhg Collins", null, "Rosscarbery", null, "tadhg.collins@example.com", 2025, null],
        ["Helen Stokes", "Stokes Yoga", "Ballinspittle", "+353 20 910 0228", "helen@stokesyoga.example", 2024, "Studio is on the Kinsale road, ring for directions."],
        ["Martin Keohane", null, "Timoleague", "+353 20 910 0233", "martin.keohane@example.com", 2022, null],
        ["Deirdre Foley", "Foley's Bookshop", "Bandon", "+353 20 910 0247", "deirdre@foleysbooks.example", 2023, null],
    ].map((c, i) => ({ id: "K" + (301 + i * 4), contactName: c[0], company: c[1], town: c[2], phone: c[3], email: c[4], customerSince: c[5], notes: c[6] }));

    // customer index, ordered, delivered, status, items
    const orders = [
        [6, "2024-01-22", "2024-03-15", "delivered", [["Dresser, pine, 120 cm", 1, 1450]]],
        [2, "2024-03-05", "2024-04-26", "delivered", [["Bedside table, oak, one drawer", 8, 165]]],
        [3, "2024-04-11", "2024-06-07", "delivered", [["Counter top, oak, 320 x 65 cm", 1, 1280], ["Stool, oak, 65 cm", 4, 145]]],
        [9, "2024-05-20", "2024-07-19", "delivered", [["Meeting table, walnut, 280 x 110 cm", 1, 3900]]],
        [11, "2024-06-03", "2024-07-05", "delivered", [["Shoe rack, birch, 200 cm", 2, 240]]],
        [5, "2024-09-16", "2024-11-01", "delivered", [["Table, ash, 70 x 70 cm", 6, 310]]],
        [0, "2024-10-08", "2024-11-29", "delivered", [["Table, oak, 180 x 90 cm", 1, 1650]]],
        [1, "2024-11-04", "2025-01-17", "delivered", [["Bookcase, oak, 200 x 90 cm", 1, 1390]]],
        [13, "2025-01-13", "2025-02-28", "delivered", [["Display shelf, ash, 150 cm", 3, 420]]],
        [2, "2025-02-03", "2025-03-14", "delivered", [["Side table, ash, round, 45 cm", 6, 135]]],
        [5, "2025-03-10", "2025-04-18", "delivered", [["Bench, ash, 110 cm", 2, 290]]],
        [4, "2025-03-24", "2025-05-09", "delivered", [["Bench, ash, 260 cm", 1, 640], ["Coat rail, ash, 120 cm", 1, 85]]],
        [1, "2025-04-07", "2025-05-23", "delivered", [["Garden bench, oak, 150 cm", 1, 520]]],
        [10, "2025-04-15", null, "cancelled", [["Bench, ash, 180 cm", 1, 460]]],
        [3, "2025-04-29", "2025-06-13", "delivered", [["Stool, ash, 65 cm", 6, 140]]],
        [7, "2025-05-12", "2025-07-04", "delivered", [["Bench, beech, 200 cm", 2, 410], ["Side table, beech, 50 cm", 1, 130]]],
        [12, "2025-06-17", "2025-08-08", "delivered", [["Wardrobe, oak, 160 cm", 1, 2350]]],
        [8, "2025-07-21", "2025-09-12", "delivered", [["Table, elm, 200 x 95 cm", 1, 2100], ["Bench, elm, 190 cm", 2, 480]]],
        [11, "2025-09-02", "2025-10-10", "delivered", [["Bench, ash, 240 cm", 1, 610]]],
        [4, "2025-10-06", "2025-11-21", "delivered", [["Table, ash, 70 x 70 cm", 4, 325]]],
        [0, "2025-11-11", null, "in_workshop", [["Chair, oak", 6, 285]]],
        [9, "2025-12-01", null, "in_workshop", [["Reception desk, walnut, 220 cm", 1, 4200]]],
        [2, "2026-01-19", null, "in_workshop", [["Bench, ash, 140 cm", 1, 395]]],
        [13, "2026-02-02", null, "in_workshop", [["Ladder, ash, 240 cm", 1, 260]]],
    ].map((o, i) => {
        const items = o[4].map(([description, quantity, price]) => ({ description, quantity, price }));
        return {
            id: "ORD-" + (1188 + i),
            customerId: customers[o[0]].id,
            orderedOn: o[1],
            deliveredOn: o[2],
            status: o[3],
            items,
            total: items.reduce((sum, it) => sum + it.quantity * it.price, 0),
        };
    }).reverse();

    return {
        searchCustomers({ query }) {
            const q = query.toLowerCase();
            return {
                customers: customers.filter(c => [c.contactName, c.company, c.town, c.notes].some(t => t !== null && t.toLowerCase().indexOf(q) >= 0)),
            };
        },
        listOrders({ customerId, from, to }) {
            if (customerId && !customers.some(c => c.id === customerId)) throw new Error("No customer with id " + customerId);
            return { orders: orders.filter(o => (!customerId || o.customerId === customerId) && (!from || o.orderedOn >= from) && (!to || o.orderedOn <= to)) };
        },
    };
}
