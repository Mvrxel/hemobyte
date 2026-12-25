(now) => {
    const orders = [
        {
            orderNumber: 20811, customer: { id: "cus_3301", name: "Matteo Ricci", email: "m.ricci@mail.example" },
            status: "completed", placedAt: "2026-10-06T18:22:00Z",
            items: [{ id: "it_1", sku: "POL-120", name: "Trekking poles Tind", size: null, quantity: 1, unitPrice: 59.9 }],
            shippingCost: 4.9, total: 64.8
        },
        {
            orderNumber: 20812, customer: { id: "cus_2874", name: "Annika Vogt", email: "annika.vogt@mail.example" },
            status: "completed", placedAt: "2026-10-07T07:41:00Z",
            items: [
                { id: "it_1", sku: "SLP-005", name: "Sleeping bag Vidde", size: "L", quantity: 1, unitPrice: 129 },
                { id: "it_2", sku: "MAT-020", name: "Camping mat", size: null, quantity: 1, unitPrice: 45 }
            ],
            shippingCost: 0, total: 174
        },
        {
            orderNumber: 20813, customer: { id: "cus_3312", name: "Oskar Lind", email: "oskar.lind@mail.example" },
            status: "cancelled", placedAt: "2026-10-08T20:15:00Z",
            items: [{ id: "it_1", sku: "LMP-300", name: "Headlamp 300", size: null, quantity: 1, unitPrice: 34.5 }],
            shippingCost: 4.9, total: 39.4
        },
        {
            orderNumber: 20814, customer: { id: "cus_1950", name: "Claire Dubois", email: "claire.dubois@mail.example" },
            status: "completed", placedAt: "2026-10-09T12:03:00Z",
            items: [{ id: "it_1", sku: "BOT-DOV-41", name: "Hiking boots Dovre", size: "41", quantity: 1, unitPrice: 189 }],
            shippingCost: 0, total: 189
        },
        {
            orderNumber: 20815, customer: { id: "cus_3318", name: "Pieter de Boer", email: "pdeboer@mail.example" },
            status: "completed", placedAt: "2026-10-10T09:37:00Z",
            items: [{ id: "it_1", sku: "BAG-022", name: "Daypack 22 l", size: null, quantity: 1, unitPrice: 79 }],
            shippingCost: 4.9, total: 83.9
        },
        {
            orderNumber: 20816, customer: { id: "cus_2207", name: "Sara Nyström", email: "sara.nystrom@mail.example" },
            status: "completed", placedAt: "2026-10-11T08:12:00Z",
            items: [{ id: "it_1", sku: "FLC-W-M", name: "Fleece jacket Lune", size: "M", quantity: 2, unitPrice: 69 }],
            shippingCost: 0, total: 138
        },
        {
            orderNumber: 20817, customer: { id: "cus_2641", name: "Ingrid Solheim", email: "ingrid.solheim@mail.example" },
            status: "completed", placedAt: "2026-10-11T16:48:00Z",
            items: [
                { id: "it_1", sku: "SCK-WOL-39", name: "Wool hiking socks", size: "39", quantity: 2, unitPrice: 14.9 },
                { id: "it_2", sku: "RNJ-FJE-M", name: "Rain jacket Fjell", size: "M", quantity: 1, unitPrice: 149 },
                { id: "it_3", sku: "BOT-DOV-39", name: "Hiking boots Dovre", size: "39", quantity: 1, unitPrice: 189 }
            ],
            shippingCost: 0, total: 367.8
        },
        {
            orderNumber: 20818, customer: { id: "cus_3325", name: "Jonas Keller", email: "jonas.keller@mail.example" },
            status: "completed", placedAt: "2026-10-14T19:30:00Z",
            items: [
                { id: "it_1", sku: "STV-010", name: "Gas stove Glo", size: null, quantity: 1, unitPrice: 64 },
                { id: "it_2", sku: "POT-003", name: "Pot set for two", size: null, quantity: 1, unitPrice: 52 }
            ],
            shippingCost: 0, total: 116
        },
        {
            orderNumber: 20874, customer: { id: "cus_3390", name: "Emma Byrne", email: "emma.byrne@mail.example" },
            status: "shipped", placedAt: "2026-11-08T10:55:00Z",
            items: [{ id: "it_1", sku: "RNT-FJE-S", name: "Rain trousers Fjell", size: "S", quantity: 1, unitPrice: 88 }],
            shippingCost: 4.9, total: 92.9
        },
        {
            orderNumber: 20876, customer: { id: "cus_2641", name: "Ingrid Solheim", email: "ingrid.solheim@mail.example" },
            status: "paid", placedAt: "2026-11-09T21:06:00Z",
            items: [{ id: "it_1", sku: "THR-075", name: "Vacuum flask 0.75 l", size: null, quantity: 1, unitPrice: 32 }],
            shippingCost: 4.9, total: 36.9
        }
    ];

    // id, orderNumber, carrier, trackingNumber, itemIds, shippedOn, deliveredOn
    const shipments = [
        ["shp_9101", 20811, "DHL", "JJD0149920811", ["it_1"], "2026-10-07", "2026-10-09"],
        ["shp_9104", 20812, "DHL", "JJD0149920845", ["it_1", "it_2"], "2026-10-08", "2026-10-12"],
        ["shp_9110", 20814, "GLS", "GL77120345", ["it_1"], "2026-10-10", "2026-10-13"],
        ["shp_9113", 20815, "DHL", "JJD0149920932", ["it_1"], "2026-10-12", "2026-10-15"],
        ["shp_9115", 20816, "PostNord", "PN5520917734", ["it_1"], "2026-10-12", "2026-10-16"],
        ["shp_9116", 20817, "PostNord", "PN5520917741", ["it_1", "it_2"], "2026-10-12", "2026-10-14"],
        ["shp_9128", 20818, "DHL", "JJD0149921077", ["it_1", "it_2"], "2026-10-15", "2026-10-19"],
        ["shp_9131", 20817, "PostNord", "PN5520918026", ["it_3"], "2026-10-19", "2026-10-21"],
        ["shp_9240", 20874, "GLS", "GL77129981", ["it_1"], "2026-11-09", null]
    ].map(([id, orderNumber, carrier, trackingNumber, itemIds, shippedOn, deliveredOn]) => ({
        id, orderNumber, carrier, trackingNumber,
        status: deliveredOn ? "delivered" : "in_transit",
        itemIds, shippedOn, deliveredOn
    }));

    const findOrder = (orderNumber) => {
        const order = orders.find(o => o.orderNumber === orderNumber);
        if (!order) throw new Error("There is no order " + orderNumber);
        return order;
    };

    return {
        getOrder({ orderNumber }) {
            return findOrder(orderNumber);
        },
        listShipments({ orderNumber }) {
            findOrder(orderNumber);
            return { shipments: shipments.filter(s => s.orderNumber === orderNumber) };
        }
    };
}
