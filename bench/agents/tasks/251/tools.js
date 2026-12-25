(now) => {
    const names = { m_01: "Daphne", m_02: "Lukas", m_03: "Renate", m_04: "Teo", m_05: "Familie Gruber", m_06: "Ines", m_07: "Walter", m_08: "Hannah & Max" };
    const members = ids => ids.map(id => ({ id, name: names[id] }));
    const lines = rows => rows.map(([memberId, productId, ordered, received]) => ({ memberId, productId, ordered, received }));

    const orders = [
        {
            id: "go_14", title: "Wine from Naoussa, autumn", supplier: "Ktima Vassilis", status: "collecting", arrivedOn: null, organiserId: "m_02",
            members: members(["m_02", "m_07"]),
            lines: lines([["m_02", "w_rose", 6, null], ["m_07", "w_red", 12, null]]),
            bills: [],
        },
        {
            id: "go_13", title: "Olive oil pallet, spring", supplier: "Elaiones Kalamata", status: "arrived", arrivedOn: "2026-04-16", organiserId: "m_01",
            members: members(["m_01", "m_02", "m_03", "m_04", "m_05", "m_06", "m_07", "m_08"]),
            lines: lines([
                ["m_01", "p_oil5", 4, 4], ["m_01", "p_olives", 6, 6], ["m_01", "p_oregano", 3, 3],
                ["m_02", "p_oil5", 2, 2], ["m_02", "p_honey", 2, 2],
                ["m_03", "p_oil5", 1, 1], ["m_03", "p_oil1", 3, 3], ["m_03", "p_soap", 10, 10],
                ["m_04", "p_oil5", 3, 1], ["m_04", "p_olives", 2, 2],
                ["m_05", "p_oil5", 8, 8], ["m_05", "p_olives", 12, 12], ["m_05", "p_honey", 4, 4],
                ["m_06", "p_oil1", 6, 5], ["m_06", "p_oregano", 2, 2], ["m_06", "p_tapenade", 4, 4],
                ["m_07", "p_oil5", 2, 2], ["m_07", "p_tapenade", 3, 3], ["m_07", "p_honey", 1, 1],
                ["m_08", "p_oil5", 3, 3], ["m_08", "p_soap", 6, 6], ["m_08", "p_olives", 4, 4],
            ]),
            bills: [
                { label: "Freight Kalamata–Graz", amount: 212.4, billedOn: "2026-04-15" },
                { label: "Depot: unloading and storage", amount: 49, billedOn: "2026-04-17" },
            ],
        },
        {
            id: "go_11", title: "Olive oil pallet, autumn", supplier: "Elaiones Kalamata", status: "settled", arrivedOn: "2025-10-22", organiserId: "m_01",
            members: members(["m_01", "m_03", "m_05"]),
            lines: lines([["m_01", "p_oil5", 5, 5], ["m_03", "p_oil5", 2, 2], ["m_05", "p_oil5", 9, 9], ["m_05", "p_olives", 6, 6]]),
            bills: [{ label: "Freight Kalamata–Graz", amount: 168, billedOn: "2025-10-21" }],
        },
    ];
    const products = {
        "Elaiones Kalamata": [
            { id: "p_oil5", name: "Olive oil extra virgin, 5 l canister", price: 47.5, weightKg: 4.95, organic: true },
            { id: "p_oil1", name: "Olive oil extra virgin, 1 l bottle", price: 12.8, weightKg: 1.42, organic: true },
            { id: "p_olives", name: "Kalamata olives, 1 kg jar", price: 9.4, weightKg: 1.65, organic: false },
            { id: "p_tapenade", name: "Olive paste, 180 g", price: 4.9, weightKg: 0.31, organic: false },
            { id: "p_honey", name: "Thyme honey, 950 g", price: 15.9, weightKg: 1.38, organic: true },
            { id: "p_oregano", name: "Mountain oregano, 50 g", price: 2.6, weightKg: 0.07, organic: true },
            { id: "p_soap", name: "Olive oil soap, 100 g", price: 2.3, weightKg: 0.11, organic: false },
            { id: "p_vinegar", name: "Balsamic vinegar, 500 ml", price: 7.2, weightKg: 0.92, organic: false },
        ],
        "Ktima Vassilis": [
            { id: "w_red", name: "Xinomavro 2023", price: 11.9, weightKg: 1.3, organic: false },
            { id: "w_rose", name: "Rosé 2025", price: 9.5, weightKg: 1.3, organic: false },
        ],
    };
    const payments = {
        go_14: [],
        go_13: [
            ["m_02", 50, "2026-03-08", "transfer", "Deposit olive oil"],
            ["m_03", 50, "2026-03-09", "transfer", "Deposit"],
            ["m_04", 100, "2026-03-09", "cash", null],
            ["m_05", 250, "2026-03-10", "transfer", "Gruber deposit"],
            ["m_07", 50, "2026-03-12", "cash", null],
            ["m_08", 50, "2026-03-13", "transfer", "Deposit oil Hannah"],
            ["m_08", 80, "2026-04-02", "transfer", "Rest will follow"],
        ],
        go_11: [
            ["m_03", 116.35, "2025-10-28", "transfer", null],
            ["m_05", 574.9, "2025-11-02", "transfer", null],
        ],
    };

    const find = id => {
        const order = orders.find(o => o.id === id);
        if (!order) throw new Error("Group order not found: " + id);
        return order;
    };

    return {
        listGroupOrders() {
            return orders.map(({ id, title, supplier, status, arrivedOn }) => ({ id, title, supplier, status, arrivedOn }));
        },
        getGroupOrder({ groupOrderId }) {
            const order = find(groupOrderId);
            return { ...order, members: order.members.map(m => ({ ...m })), lines: order.lines.map(l => ({ ...l })), bills: order.bills.map(b => ({ ...b })) };
        },
        listProducts({ supplier }) {
            if (!products[supplier]) throw new Error("Unknown supplier: " + supplier);
            return products[supplier].map(p => ({ ...p }));
        },
        listPayments({ groupOrderId }) {
            find(groupOrderId);
            return payments[groupOrderId].map(([memberId, amount, receivedOn, method, note], i) => ({ id: "pay_" + groupOrderId.slice(3) + "0" + (i + 1), memberId, amount, receivedOn, method, note }));
        },
    };
}
