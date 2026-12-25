(now) => {
    // sku, title, price, shelf, on hand, reorder point
    const stock = [
        ["TEA-ASS-100", "Assam loose leaf, 100 g", 7.9, "A-02", 34, 10],
        ["TEA-DAR-100", "Darjeeling first flush, 100 g", 14.5, "A-03", 6, 5],
        ["TEA-ERL-100", "Earl Grey, 100 g", 7.9, "A-04", 21, 10],
        ["TEA-ROO-100", "Rooibos vanilla, 100 g", 6.9, "A-06", 18, 8],
        ["TEA-MIN-050", "Moroccan mint, 50 g", 5.5, "A-07", 9, 8],
        ["TEA-GEN-100", "Genmaicha, 100 g", 9.8, "A-08", 3, 5],
        ["SPI-CAR-040", "Green cardamom pods, 40 g", 6.4, "B-01", 27, 10],
        ["SPI-CIN-080", "Ceylon cinnamon sticks, 80 g", 5.9, "B-02", 14, 8],
        ["SPI-SAF-001", "Saffron threads, 1 g", 11.9, "B-05", 4, 5],
        ["SPI-GAR-060", "Garam masala, 60 g", 4.9, "B-05", 16, 8],
        ["SPI-SUM-060", "Sumac, 60 g", 4.5, "B-07", 11, 6],
        ["SPI-VAN-002", "Vanilla pods, 2 pieces", 8.9, "B-08", 5, 6],
        ["ACC-INF-STD", "Tea infuser, stainless steel", 9.5, "C-01", 12, 4],
        ["ACC-TIN-250", "Storage tin, 250 ml", 6.2, "C-03", 7, 6],
        ["ACC-POT-800", "Glass teapot, 800 ml", 32, "C-06", 2, 2],
        ["GFT-TRI-003", "Spice trio gift box", 16.9, "C-08", 6, 4],
        ["GFT-ADV-026", "Advent tea box 2026", 29, null, 40, 0],
    ];
    const rows = [
        ["4893", "2026-10-06T05:41:00Z", "Mirjam Stolk", "pending", "not_shipped", "parcel", [["ACC-POT-800", 1], ["TEA-ERL-100", 1]], null],
        ["4892", "2026-10-05T21:58:00Z", "Jelle Brandsma", "paid", "not_shipped", "letter", [["SPI-SAF-001", 2], ["SPI-CAR-040", 1]], null],
        ["4891", "2026-10-05T20:07:00Z", "Agnes Lindqvist", "paid", "not_shipped", "parcel", [["GFT-ADV-026", 3]], "Three separate gift cards please, if possible"],
        ["4890", "2026-10-05T18:33:00Z", "Tobias Kern", "paid", "not_shipped", "parcel", [["TEA-GEN-100", 2], ["ACC-INF-STD", 1], ["TEA-ASS-100", 1]], null],
        ["4889", "2026-10-05T15:20:00Z", "Lucie Hamon", "refunded", "not_shipped", "letter", [["SPI-SUM-060", 2]], "Ordered twice by mistake, sorry"],
        ["4888", "2026-10-05T15:16:00Z", "Lucie Hamon", "paid", "not_shipped", "letter", [["SPI-SUM-060", 2]], null],
        ["4887", "2026-10-05T11:49:00Z", "Pieter van Aken", "paid", "shipped", "parcel", [["TEA-ROO-100", 2], ["TEA-MIN-050", 1]], null],
        ["4886", "2026-10-05T09:02:00Z", "Ines Caldeira", "paid", "not_shipped", "pickup_point", [["ACC-POT-800", 1], ["ACC-TIN-250", 2], ["TEA-DAR-100", 1]], null],
        ["4885", "2026-10-04T22:14:00Z", "Rosa Feld", "pending", "cancelled", "parcel", [["GFT-TRI-003", 1]], null],
        ["4884", "2026-10-04T19:45:00Z", "Bram Hoekstra", "paid", "not_shipped", "parcel", [["TEA-ASS-100", 3], ["TEA-ERL-100", 2], ["SPI-CIN-080", 1]], null],
        ["4883", "2026-10-04T17:30:00Z", "Camille Aubry", "paid", "not_shipped", "letter", [["SPI-SAF-001", 1], ["SPI-GAR-060", 2]], null],
        ["4882", "2026-10-04T13:11:00Z", "Stefan Moser", "paid", "not_shipped", "parcel", [["GFT-ADV-026", 1], ["TEA-GEN-100", 1], ["TEA-ROO-100", 1]], null],
        ["4881", "2026-10-04T10:26:00Z", "Yara Mertens", "paid", "shipped", "letter", [["SPI-VAN-002", 1]], null],
        ["4880", "2026-10-04T08:52:00Z", "Olaf Brinkmann", "paid", "not_shipped", "parcel", [["ACC-POT-800", 1], ["ACC-INF-STD", 2], ["TEA-GEN-100", 1]], "Please pack the teapot well, the last one arrived cracked"],
        ["4879", "2026-10-03T20:39:00Z", "Noor Verbeek", "paid", "not_shipped", "letter", [["SPI-SAF-001", 2]], null],
        ["4878", "2026-10-03T16:04:00Z", "Hugo Peeters", "pending", "not_shipped", "letter", [["SPI-VAN-002", 2], ["SPI-CIN-080", 1]], null],
        ["4877", "2026-10-03T14:47:00Z", "Karin Ostermann", "paid", "not_shipped", "parcel", [["TEA-ERL-100", 1], ["SPI-CAR-040", 2], ["SPI-CIN-080", 2], ["ACC-TIN-250", 1]], null],
        ["4876", "2026-10-03T09:18:00Z", "Daan Willems", "paid", "shipped", "parcel", [["TEA-ASS-100", 2], ["ACC-INF-STD", 1]], null],
        ["4875", "2026-10-02T21:25:00Z", "Eva Rusnak", "paid", "shipped", "letter", [["SPI-GAR-060", 1], ["SPI-SUM-060", 1]], null],
        ["4874", "2026-10-02T18:56:00Z", "Paul Kessler", "refunded", "cancelled", "parcel", [["GFT-TRI-003", 2]], null],
        ["4873", "2026-10-02T12:03:00Z", "Sofie Claes", "paid", "not_shipped", "pickup_point", [["TEA-ROO-100", 2], ["TEA-DAR-100", 1], ["SPI-GAR-060", 1]], "Back from holiday on 6 October, please don't send earlier"],
        ["4872", "2026-10-02T08:40:00Z", "Marten de Wit", "paid", "shipped", "parcel", [["TEA-DAR-100", 2]], null],
        ["4871", "2026-10-01T19:12:00Z", "Hanne Voss", "paid", "shipped", "parcel", [["ACC-TIN-250", 4], ["TEA-ASS-100", 4]], null],
    ];
    const orders = rows.map(([number, placedAt, customerName, paymentStatus, shippingStatus, shippingMethod, items, note]) => {
        const lines = items.map(([sku, quantity]) => {
            const s = stock.find(x => x[0] === sku);
            return { sku, title: s[1], quantity, unitPrice: s[2] };
        });
        const cents = lines.reduce((sum, l) => sum + Math.round(l.unitPrice * 100) * l.quantity, 0);
        return { number, placedAt, customerName, paymentStatus, shippingStatus, shippingMethod, lines, note, itemsTotal: cents / 100 };
    });
    return {
        listOrders({ paymentStatus, shippingStatus, page = 1 } = {}) {
            const found = orders.filter(o =>
                (!paymentStatus || o.paymentStatus === paymentStatus) &&
                (!shippingStatus || o.shippingStatus === shippingStatus));
            return { orders: found.slice((page - 1) * 10, page * 10), nextPage: page * 10 < found.length ? page + 1 : null };
        },
        getStock({ skus }) {
            if (skus.length > 25) throw new Error("At most 25 SKUs per request");
            return {
                items: stock
                    .filter(s => skus.indexOf(s[0]) >= 0)
                    .map(([sku, title, price, shelf, onHand, reorderPoint]) => ({ sku, title, shelf, onHand, reorderPoint })),
            };
        },
    };
}
