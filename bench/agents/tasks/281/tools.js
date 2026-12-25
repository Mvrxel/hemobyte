(now) => {
    const V = "Velotech";
    const G = "Gummi Krause";
    const R = "Radhaus Import";
    const products = [
        ["BR-101", "Brake pads disc, resin", V, "VT-40110", "B2", 3, 14.9],
        ["BR-102", "Brake pads rim, pair", V, "VT-40125", "B2", 17, 8.9],
        ["BR-104", "Brake pads disc, metal", V, "VT-40118", "B2", 1, 18.9],
        ["BR-110", "Brake disc 160 mm", V, "VT-40260", "B3", 4, 24.9],
        ["BR-111", "Brake disc 180 mm", V, "VT-40280", "B3", 2, 27.9],
        ["GR-801", "Grips ergonomic, pair", V, "VT-61020", "E1", 2, 29.9],
        ["GR-805", "Bar tape black", R, "4410-BK", "E1", 6, 17.5],
        ["GR-806", "Bar tape cork", R, "4410-CK", "E1", 3, 17.5],
        ["KA-501", "Brake cable stainless", V, "VT-33005", "C1", 6, 4.5],
        ["KA-502", "Gear cable stainless", V, "VT-33006", "C1", 4, 4.5],
        ["KA-510", "Outer casing 5 mm, per metre", V, "VT-33150", "C1", 8, 3.2],
        ["KA-511", "Outer casing 4 mm, per metre", V, "VT-33140", "C1", 21, 3.2],
        ["KT-201", "Chain 11-speed", V, "VT-20011", "A1", 2, 34.9],
        ["KT-204", "Chain 9-speed", V, "VT-20009", "A1", 0, 24.9],
        ["KT-205", "Chain 10-speed", V, "VT-20010", "A1", 7, 29.9],
        ["KT-206", "Chain 8-speed", V, "VT-20008", "A1", 5, 19.9],
        ["KT-210", "Chain link 11-speed", V, "VT-20091", "A1", 3, 5.9],
        ["LG-701", "Bottom bracket BSA 68 mm", V, "VT-51068", "D2", 1, 32.9],
        ["LG-702", "Bottom bracket press-fit", V, "VT-51086", "D2", 2, 44.9],
        ["LG-710", "Headset 1 1/8 inch", R, "7702-118", "D2", 2, 38.5],
        ["LI-301", "Front light 60 lux", R, "9003-60", "F1", 4, 59.9],
        ["LI-302", "Rear light with brake light", R, "9011-B", "F1", 5, 34.9],
        ["LI-305", "Dynamo cable, per metre", R, null, "F1", 30, 1.8],
        ["PD-601", "Flat pedals alloy, pair", V, "VT-72015", "E3", 1, 39.9],
        ["PD-603", "Clipless pedals, pair", V, "VT-72040", "E3", 2, 64.9],
        ["RE-901", "Tyre 28 x 1.40 puncture protection", G, "GK-2814P", "G1", 6, 36.9],
        ["RE-902", "Tyre 28 x 1.75 puncture protection", G, "GK-2817P", "G1", 4, 38.9],
        ["RE-905", "Tyre 29 x 2.25", G, "GK-2922", "G2", 3, 46.9],
        ["RE-910", "Rim tape 18 mm", G, "GK-RT18", "G3", 25, 3.5],
        ["SL-401", "Inner tube 28 inch, 40 mm valve", V, "VT-10284", "G3", 5, 7.9],
        ["SL-402", "Inner tube 28 inch, 60 mm valve", V, "VT-10286", "G3", 12, 8.9],
        ["SL-403", "Inner tube 29 inch", V, "VT-10290", "G3", 2, 8.9],
        ["SL-410", "Inner tube 20 inch", V, "VT-10200", "G3", 9, 6.9],
        ["SO-001", "Used wheel, various", "Workshop", null, null, 7, 25],
        ["WZ-120", "Chain oil 100 ml", R, "1200-100", "H1", 14, 9.9],
        ["WZ-121", "Brake cleaner 400 ml", R, "1210-400", "H1", 8, 7.9],
        ["ZK-308", "Cassette 8-speed 11-32", V, "VT-21832", "A2", 3, 27.9],
        ["ZK-310", "Cassette 11-speed 11-34", V, "VT-21134", "A2", 1, 62.9],
    ].map(([partNumber, name, supplier, supplierItemNumber, shelf, inStock, price]) => ({ partNumber, name, supplier, supplierItemNumber, shelf, inStock, price }));

    const orders = [
        {
            id: "PO-2026-031", supplier: V, orderedOn: "2026-04-08", status: "closed",
            lines: [["BR-102", 20, 4.1], ["KT-206", 5, 9.6], ["SL-402", 15, 3.9], ["SL-410", 10, 2.9]],
        },
        {
            id: "PO-2026-037", supplier: G, orderedOn: "2026-04-28", status: "confirmed",
            lines: [["RE-901", 6, 18.4], ["RE-902", 6, 19.3], ["RE-910", 20, 1.2]],
        },
        {
            id: "PO-2026-038", supplier: V, orderedOn: "2026-04-29", status: "confirmed",
            lines: [
                ["SL-401", 30, 3.4], ["SL-403", 20, 3.9], ["KT-201", 5, 17.2], ["KT-204", 5, 11.9], ["KT-210", 10, 2.3],
                ["ZK-310", 2, 34.5], ["BR-101", 10, 6.8], ["BR-104", 6, 8.7], ["KA-501", 20, 1.4], ["KA-502", 20, 1.4],
                ["KA-510", 25, 0.95], ["PD-601", 4, 19.8], ["LG-701", 3, 15.6], ["GR-801", 6, 13.9],
            ],
        },
        {
            id: "PO-2026-039", supplier: R, orderedOn: "2026-05-04", status: "sent",
            lines: [["LI-301", 4, 31.2], ["WZ-120", 12, 4.6]],
        },
    ];

    const notes = [
        {
            id: "DN-60418", supplier: G, purchaseOrderId: "PO-2026-037", receivedAt: "2026-05-05T08:47:00Z",
            cartons: [
                [["GK-2814P", "Tyre 28x1.40 PP", 6], ["GK-2817P", "Tyre 28x1.75 PP", 6]],
                [["GK-RT18", "Rim tape 18 mm", 20]],
            ],
        },
        {
            id: "DN-60417", supplier: V, purchaseOrderId: "PO-2026-038", receivedAt: "2026-05-05T07:32:00Z",
            cartons: [
                [["VT-10284", "Tube 28in SV40", 20], ["VT-10290", "Tube 29in SV48", 12], ["VT-33150", "Brake casing 5mm black (m)", 25]],
                [["VT-10284", "Tube 28in SV40", 10], ["VT-10290", "Tube 29in SV48", 12], ["VT-33005", "Brake inner cable inox", 20], ["VT-33006", "Shift inner cable inox", 10], ["VT-61020", "Ergo grip pair", 6]],
                [["VT-20011", "Chain 11s 118L", 5], ["VT-20010", "Chain 10s 116L", 5], ["VT-20091", "Master link 11s", 10], ["VT-21134", "Cassette 11s 11-34", 2], ["VT-40110", "Disc pads resin", 10], ["VT-40118", "Disc pads sintered", 4]],
                [["VT-72015", "Pedal flat alu", 4], ["VT-51068", "BB BSA 68", 3], ["VT-77310", "Tubeless valve 44 mm, pair", 2]],
            ],
        },
        {
            id: "DN-60371", supplier: V, purchaseOrderId: "PO-2026-031", receivedAt: "2026-04-14T09:20:00Z",
            cartons: [
                [["VT-40125", "Rim pads pair", 20], ["VT-20008", "Chain 8s 114L", 5]],
                [["VT-10286", "Tube 28in SV60", 15], ["VT-10200", "Tube 20in", 10]],
            ],
        },
    ];

    return {
        listDeliveryNotes({ from, to }) {
            return notes
                .filter(n => n.receivedAt.slice(0, 10) >= from && n.receivedAt.slice(0, 10) <= to)
                .map(n => ({
                    ...n,
                    cartons: n.cartons.map((lines, i) => ({
                        cartonNumber: i + 1,
                        lines: lines.map(([supplierItemNumber, description, quantity]) => ({ supplierItemNumber, description, quantity })),
                    })),
                }));
        },
        getPurchaseOrder({ purchaseOrderId }) {
            const order = orders.find(o => o.id === purchaseOrderId);
            if (!order) throw new Error("Purchase order not found: " + purchaseOrderId);
            return { ...order, lines: order.lines.map(([partNumber, quantity, unitCost]) => ({ partNumber, quantity, unitCost })) };
        },
        listProducts({ supplier, page = 1 }) {
            const found = products.filter(p => !supplier || p.supplier === supplier);
            return { products: found.slice((page - 1) * 20, page * 20).map(p => ({ ...p })), nextPage: page * 20 < found.length ? page + 1 : null };
        },
    };
}
