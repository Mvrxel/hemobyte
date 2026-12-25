(now) => {
    const products = {
        RO15: ["Rosehip face oil, 15 ml", 12],
        RO30: ["Rosehip face oil, 30 ml", 19],
        CB50: ["Calendula balm, 50 ml", 14],
        OS100: ["Oat milk soap, 100 g", 6],
        LR10: ["Rose lip balm, 10 ml", 5],
    };
    const batches = [
        ["RH2601A", "Rosehip face oil", "2026-01-08", "2027-01-08", 220],
        ["LR2512B", "Rose lip balm", "2025-12-03", "2027-06-03", 300],
        ["CB2512A", "Calendula balm", "2025-12-01", "2026-12-01", 160],
        ["RH2511B", "Rosehip face oil", "2025-11-19", "2026-11-19", 180],
        ["OS2511A", "Oat milk soap", "2025-11-04", "2027-11-04", 400],
        ["CB2510A", "Calendula balm", "2025-10-06", "2026-10-06", 160],
        ["RH2509C", "Rosehip face oil", "2025-09-18", "2026-09-18", 180],
    ].map(([code, product, madeOn, bestBefore, pieces]) => ({ code, product, madeOn, bestBefore, pieces }));
    const customers = [
        ["C-2041", "Naomi Fletcher", "naomi.fletcher@example.com", "07700 900211", "Hebden Bridge", true],
        ["C-2057", "Ruth Applegarth", "ruth.applegarth@example.com", null, "Ludlow", true],
        ["C-2063", "Simone Baptiste", "simone.b@example.org", "07700 900463", "Bristol", false],
        ["C-2070", "Kerry Lomax", "kerry.lomax@example.com", "07700 900170", "Preston", true],
        ["C-2088", "Dilys Pugh", "dilys.pugh@example.org", "01632 960442", "Machynlleth", false],
        ["C-2094", "Anya Kowalska", "anya.k@example.com", null, "Leeds", true],
        ["C-2102", "Harpreet Gill", "harpreet.gill@example.com", "07700 900802", "Coventry", false],
        ["C-2115", "Moira Sinclair", "moira.sinclair@example.org", "01632 960915", "Oban", true],
        ["C-2121", "Philippa Dean", "pip.dean@example.com", "07700 900321", "Lewes", true],
        ["C-2136", "Owen Tranter", "owen.tranter@example.com", null, "Hereford", false],
        ["C-2149", "Celia Brook", "celia.brook@example.org", "07700 900549", "Frome", true],
    ].map(([id, name, email, phone, town, newsletter]) => ({ id, name, email, phone, town, newsletter }));
    const guests = {
        joan: { name: "Joan Metcalfe", email: "joan.metcalfe@example.com", phone: "01632 960377" },
        bethan: { name: "Bethan Rowlands", email: "bethan.rowlands@example.org", phone: null },
        leo: { name: "Leo Marchetti", email: "leo.marchetti@example.com", phone: "07700 900736" },
        grace: { name: "Grace Oduya", email: "grace.oduya@example.com", phone: "07700 900918" },
        paul: { name: "Paul Hendry", email: "paul.hendry@example.org", phone: null },
        tess: { name: "Tess Wainwright", email: "tess.w@example.com", phone: "07700 900655" },
    };
    // order, customer or guest, placed on, parcels: [shipped on, status, items]
    const rows = [
        ["10702", "C-2041", "2025-11-16", [["2025-11-17", "D", [["RO30", "RH2509C", 1], ["OS100", "OS2511A", 2]]]]],
        ["10705", "C-2115", "2025-11-19", [["2025-11-20", "D", [["CB50", "CB2510A", 1]]]]],
        ["10708", "joan", "2025-11-22", [["2025-11-24", "D", [["RO15", "RH2509C", 2]]]]],
        ["10711", "C-2063", "2025-11-23", [["2025-11-24", "D", [["RO30", "RH2509C", 1], ["CB50", "CB2510A", 1]]]]],
        ["10714", "C-2094", "2025-11-25", [["2025-11-26", "D", [["OS100", "OS2511A", 4]]]]],
        ["10716", "C-2088", "2025-11-27", [["2025-11-28", "D", [["RO30", "RH2509C", 1], ["RO30", "RH2511B", 1]]]]],
        ["10719", "bethan", "2025-11-28", [["2025-12-01", "D", [["RO15", "RH2511B", 1], ["CB50", "CB2510A", 1]]]]],
        ["10720", "C-2121", "2025-11-29", [["2025-12-01", "D", [["RO30", "RH2511B", 2]]]]],
        ["10723", "C-2057", "2025-11-30", [["2025-12-01", "D", [["OS100", "OS2511A", 3], ["CB50", "CB2510A", 2]]]]],
        ["10726", "leo", "2025-12-01", [["2025-12-02", "D", [["RO15", "RH2511B", 3]]]]],
        ["10728", "C-2136", "2025-12-02", [["2025-12-03", "R", [["RO30", "RH2511B", 1]]]]],
        ["10731", "C-2070", "2025-12-03", [["2025-12-04", "D", [["RO15", "RH2511B", 1], ["OS100", "OS2511A", 1]]]]],
        ["10733", "C-2149", "2025-12-04", [["2025-12-05", "D", [["LR10", "LR2512B", 2]]]]],
        ["10736", "grace", "2025-12-05", [["2025-12-08", "D", [["CB50", "CB2512A", 1], ["LR10", "LR2512B", 1]]]]],
        ["10738", "C-2102", "2025-12-06", [["2025-12-08", "D", [["RO30", "RH2511B", 1], ["LR10", "LR2512B", 3]]]]],
        ["10741", "C-2121", "2025-12-07", [["2025-12-08", "D", [["OS100", "OS2511A", 5]]]]],
        ["10744", "tess", "2025-12-08", [["2025-12-09", "D", [["RO30", "RH2511B", 1], ["CB50", "CB2512A", 1]]]]],
        ["10745", "C-2041", "2025-12-08", [["2025-12-09", "D", [["RO30", "RH2511B", 2]]], ["2025-12-12", "D", [["CB50", "CB2512A", 1]]]]],
        ["10748", "C-2115", "2025-12-09", [["2025-12-10", "D", [["RO15", "RH2511B", 2], ["LR10", "LR2512B", 2]]]]],
        ["10751", "paul", "2025-12-10", [["2025-12-11", "R", [["RO15", "RH2511B", 2]]]]],
        ["10752", "C-2063", "2025-12-10", [["2025-12-11", "D", [["CB50", "CB2512A", 1], ["OS100", "OS2511A", 1]]]]],
        ["10755", "joan", "2025-12-11", [["2025-12-12", "D", [["RO15", "RH2511B", 1]]]]],
        ["10757", "C-2070", "2025-12-12", [["2025-12-15", "D", [["RO15", "RH2511B", 2]]]]],
        ["10760", "C-2094", "2025-12-14", [["2025-12-15", "D", [["LR10", "LR2512B", 4]]]]],
        ["10763", "C-2057", "2025-12-15", [["2025-12-16", "D", [["RO30", "RH2511B", 1], ["OS100", "OS2511A", 2]]]]],
        ["10766", "leo", "2025-12-16", [["2025-12-17", "D", [["OS100", "OS2511A", 2]]]]],
        ["10769", "C-2136", "2025-12-17", [["2025-12-18", "D", [["CB50", "CB2512A", 2]]]]],
        ["10772", "C-2149", "2025-12-18", [["2025-12-19", "D", [["RO30", "RH2511B", 1], ["CB50", "CB2512A", 1]]], ["2025-12-22", "D", [["RO15", "RH2511B", 2]]]]],
        ["10775", "bethan", "2025-12-27", [["2025-12-29", "D", [["LR10", "LR2512B", 1]]]]],
        ["10778", "C-2102", "2026-01-02", [["2026-01-05", "D", [["OS100", "OS2511A", 3]]]]],
        ["10781", "C-2121", "2026-01-06", [["2026-01-07", "D", [["RO15", "RH2511B", 1]]]]],
        ["10784", "joan", "2026-01-09", [["2026-01-12", "D", [["RO15", "RH2511B", 1], ["RO15", "RH2601A", 1]]]]],
        ["10787", "C-2088", "2026-01-13", [["2026-01-14", "D", [["RO30", "RH2601A", 2]]]]],
        ["10790", "grace", "2026-01-17", [["2026-01-19", "D", [["RO30", "RH2601A", 1]]]]],
        ["10793", "C-2094", "2026-01-22", [["2026-01-23", "D", [["RO15", "RH2601A", 1], ["OS100", "OS2511A", 1]]]]],
        ["10796", "C-2070", "2026-01-28", [["2026-01-29", "D", [["RO30", "RH2601A", 1]]]]],
        ["10799", "tess", "2026-02-01", [["2026-02-02", "T", [["CB50", "CB2512A", 1]]]]],
    ];
    const statuses = { D: "delivered", R: "returned_to_sender", T: "in_transit" };
    const shipments = [];
    const orders = rows.map(([id, who, placedOn, parcels]) => {
        const shipmentIds = [];
        let total = 3.95;
        parcels.forEach(([shippedOn, status, items], i) => {
            const shipmentId = "SH-" + id + "-" + (i + 1);
            shipmentIds.push(shipmentId);
            shipments.push({
                id: shipmentId,
                orderId: id,
                shippedOn,
                carrier: Number(id) % 3 === 0 ? "Evri" : "Royal Mail",
                status: statuses[status],
                items: items.map(([sku, batchCode, quantity]) => ({ sku, title: products[sku][0], batchCode, quantity })),
            });
            items.forEach(([sku, batchCode, quantity]) => { total += products[sku][1] * quantity; });
        });
        const guest = guests[who] || null;
        return { id, placedOn, customerId: guest ? null : who, guest, total, shipmentIds };
    });
    shipments.sort((a, b) => a.shippedOn < b.shippedOn ? -1 : a.shippedOn > b.shippedOn ? 1 : a.id < b.id ? -1 : 1);
    return {
        listBatches({ product } = {}) {
            return batches.filter(b => !product || b.product.toLowerCase().indexOf(product.toLowerCase()) >= 0);
        },
        listShipments({ shippedFrom, shippedTo, page = 1 } = {}) {
            const found = shipments.filter(s => (!shippedFrom || s.shippedOn >= shippedFrom) && (!shippedTo || s.shippedOn <= shippedTo));
            return { shipments: found.slice((page - 1) * 20, page * 20), nextPage: page * 20 < found.length ? page + 1 : null };
        },
        getOrder({ orderId }) {
            const order = orders.find(o => o.id === orderId);
            if (!order) throw new Error("Order not found: " + orderId);
            return order;
        },
        getCustomer({ customerId }) {
            const customer = customers.find(c => c.id === customerId);
            if (!customer) throw new Error("Customer not found: " + customerId);
            return customer;
        },
    };
}
