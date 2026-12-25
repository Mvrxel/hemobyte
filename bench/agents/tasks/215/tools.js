(now) => {
    // article, title, price in cents, confirmed
    const articles = [
        ["10412", "Tomato 'Sungold', 10 seeds", 340, true],
        ["10587", "Tomato 'Gardener's Delight', 30 seeds", 270, true],
        ["11230", "Courgette 'Black Beauty', 15 seeds", 260, true],
        ["12004", "French bean 'Cobra', 60 seeds", 320, true],
        ["12118", "Broad bean 'Aquadulce', 45 seeds", 380, true],
        ["13377", "Carrot 'Nantes 2', 800 seeds", 220, true],
        ["13802", "Beetroot 'Boltardy', 250 seeds", 240, true],
        ["14550", "Kale 'Nero di Toscana', 100 seeds", 280, true],
        ["15021", "Leek 'Musselburgh', 300 seeds", 250, true],
        ["16608", "Sweet pea, old-fashioned mix, 25 seeds", 310, true],
        ["20140", "Seed potatoes 'Orla', 2 kg", 790, true],
        ["20155", "Seed potatoes 'Sarpo Mira', 2 kg", 850, false],
        ["20310", "Onion sets 'Sturon', 500 g", 490, true],
        ["30022", "Garden fleece, 2 x 10 m", 1290, true],
        ["30107", "Jute twine, 200 m", 370, true],
    ];
    const seedEntries = [
        ["Ruth", "10412", 1, null],
        ["Ruth", "20140", 1, null],
        ["Ruth", "15021", 1, null],
        ["Declan", "20155", 2, "for the big bed at the back"],
        ["Declan", "20310", 2, null],
        ["Declan", "12118", 1, null],
        ["Aoife", "10412", 2, null],
        ["Aoife", "16608", 3, null],
        ["Tomasz", "20140", 3, null],
        ["Tomasz", "13802", 1, null],
        ["Tomasz", "30107", 1, null],
        ["Siobhán", "14550", 1, null],
        ["Siobhán", "13377", 2, null],
        ["Siobhán", "11230", 1, null],
        ["Martin", "30022", 2, "one is for the communal bed but I'm paying"],
        ["Martin", "12004", 1, null],
        ["Grace", "10587", 1, null],
        ["Grace", "13377", 1, null],
        ["Grace", "20155", 1, null],
        ["Ruth", "12004", 2, null],
        ["Aoife", "20310", 1, "forgot this one!"],
        ["Siobhán", "10587", 2, null],
        ["Grace", "30107", 1, null],
    ].map(([addedBy, articleNo, quantity, note], i) => ({
        id: "e" + (501 + i), addedBy, title: articles.find(a => a[0] === articleNo)[1], articleNo, quantity, note,
    }));
    const lines = [];
    let subtotal = 0;
    articles.forEach(([articleNo, title, cents, confirmed]) => {
        const quantity = seedEntries.filter(e => e.articleNo === articleNo).reduce((sum, e) => sum + e.quantity, 0);
        if (confirmed) subtotal += cents * quantity;
        lines.push({ articleNo, title, quantity, unitPrice: cents / 100, status: confirmed ? "confirmed" : "unavailable" });
    });
    const voucher = Math.round(subtotal / 10);
    const shipping = 890;
    const orders = [
        {
            orderNumber: "88-20416",
            orderedOn: "2026-02-04",
            currency: "EUR",
            lines,
            subtotal: subtotal / 100,
            voucher: { code: "EARLYBIRD10", percent: 10, amount: voucher / 100 },
            shipping: shipping / 100,
            total: (subtotal - voucher + shipping) / 100,
        },
        {
            orderNumber: "88-17733",
            orderedOn: "2025-09-12",
            currency: "EUR",
            lines: [{ articleNo: "21044", title: "Garlic 'Solent Wight', 3 bulbs", quantity: 2, unitPrice: 6.45, status: "confirmed" }],
            subtotal: 12.9,
            voucher: null,
            shipping: 4.9,
            total: 17.8,
        },
    ];
    const everyone = ["Ruth", "Declan", "Aoife", "Tomasz", "Siobhán", "Martin", "Grace"];
    const lists = [
        { id: "ls_8f2", title: "Weekly shop", owner: "Ruth", members: ["Ruth", "Conor"], updatedOn: "2026-02-10" },
        { id: "ls_7c4", title: "Seed order spring 2026", owner: "Ruth", members: everyone, updatedOn: "2026-02-03" },
        { id: "ls_5a9", title: "Shed repairs: who brings what", owner: "Martin", members: ["Ruth", "Martin", "Declan"], updatedOn: "2025-10-18" },
        { id: "ls_3d1", title: "Seed order spring 2025", owner: "Ruth", members: ["Ruth", "Declan", "Aoife", "Grace"], updatedOn: "2025-02-09" },
    ];
    const plain = (id, addedBy, title, quantity, note = null) => ({ id, addedBy, title, articleNo: null, quantity, note });
    const entries = {
        ls_8f2: [plain("e611", "Ruth", "Milk", 2), plain("e612", "Conor", "Porridge oats", 1), plain("e613", "Ruth", "Tomatoes", 6)],
        ls_7c4: seedEntries,
        ls_5a9: [plain("e402", "Martin", "Roofing felt", 1, "have a roll left over"), plain("e403", "Declan", "Ladder", 1), plain("e404", "Ruth", "Tea and cake", 1)],
        ls_3d1: [
            { id: "e101", addedBy: "Ruth", title: "Tomato 'Sungold', 10 seeds", articleNo: "10412", quantity: 1, note: null },
            { id: "e102", addedBy: "Declan", title: "Seed potatoes 'Orla', 2 kg", articleNo: "20140", quantity: 2, note: null },
            { id: "e103", addedBy: "Grace", title: "Carrot 'Nantes 2', 800 seeds", articleNo: "13377", quantity: 1, note: null },
            { id: "e104", addedBy: "Aoife", title: "Kale 'Nero di Toscana', 100 seeds", articleNo: "14550", quantity: 1, note: null },
        ],
    };
    return {
        getOrder({ orderNumber }) {
            const order = orders.find(o => o.orderNumber === orderNumber);
            if (!order) throw new Error("No order with number " + orderNumber);
            return order;
        },
        listSharedLists() {
            return lists;
        },
        getListEntries({ listId }) {
            if (!entries[listId]) throw new Error("List not found: " + listId);
            return entries[listId];
        },
    };
}
