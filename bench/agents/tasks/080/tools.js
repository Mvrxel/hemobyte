(now) => {
    const line = (position, sku, name, quantity, unitPrice, lineTotal, costCentre) => ({ position, sku, name, quantity, unitPrice, lineTotal, costCentre });
    const orders = [
        {
            orderNumber: "B2B-4471902",
            invoiceNumber: "RE-2026-118204",
            orderedAt: "2026-06-11T08:42:00Z",
            orderedBy: "Sabine Krüger",
            status: "invoiced",
            lines: [
                line(1, "CH-2210-BK", "Office chair Merano, black", 6, 189, 1134, "310200"),
                line(2, "DK-1608-E", "Height-adjustable desk 160 x 80 cm, oak", 3, 412.5, 1237.5, "320100"),
                line(3, "MA-0220", "Monitor arm for two screens", 4, 74.9, 299.6, "310215"),
                line(4, "LA-0077", "LED desk lamp, dimmable", 5, 38.45, 192.25, "330400"),
                line(5, "FC-0300", "Filing cabinet, 3 drawers", 2, 156.8, 313.6, "330400"),
                line(6, "WB-1290", "Whiteboard 120 x 90 cm", 1, 97.35, 97.35, "340100"),
                line(7, "CH-2210-BL", "Office chair Merano, blue", 2, 189, 378, "320100"),
                line(8, "WB-0010", "Whiteboard markers, pack of 10", 4, 8.99, 35.96, "310200"),
                line(9, "FR-0045", "Footrest, adjustable", 1, 42.3, 42.3, "340100"),
            ],
            totals: { items: 3730.56, discountPercent: 5, discount: 186.53, delivery: 89, net: 3633.03, vatPercent: 19, vat: 690.28, invoiceTotal: 4323.31 },
        },
        {
            orderNumber: "B2B-4468117",
            invoiceNumber: "RE-2026-115930",
            orderedAt: "2026-05-19T12:05:00Z",
            orderedBy: "Sabine Krüger",
            status: "invoiced",
            lines: [
                line(1, "PA-0500", "Copy paper A4, 5 x 500 sheets", 20, 21.9, 438, "300100"),
                line(2, "TN-0412", "Toner black, high yield", 3, 84.5, 253.5, "300100"),
            ],
            totals: { items: 691.5, discountPercent: 0, discount: 0, delivery: 0, net: 691.5, vatPercent: 19, vat: 131.39, invoiceTotal: 822.89 },
        },
    ];
    const costCentres = [
        ["300100", "Dean's office", "Dean's office", null],
        ["310200", "Materials Science, general", "Institute of Materials Science", null],
        ["310215", "Materials Science, microscopy lab", "Institute of Materials Science", null],
        ["320100", "Structural Engineering, general", "Institute of Structural Engineering", null],
        ["320140", "Structural Engineering, test hall", "Institute of Structural Engineering", null],
        ["330400", "Hydraulic Engineering, general", "Institute of Hydraulic Engineering", null],
        ["340100", "Geodesy, general", "Institute of Geodesy", null],
        ["340120", "Geodesy, survey 2025", "Institute of Geodesy", "2025-12-31"],
    ].map(([number, name, institute, validUntil]) => ({ number, name, institute, validUntil }));
    return {
        getOrder({ orderNumber }) {
            const order = orders.find(o => o.orderNumber === orderNumber);
            if (!order) throw new Error("Order not found: " + orderNumber);
            return order;
        },
        listCostCentres() {
            return costCentres;
        },
    };
}
