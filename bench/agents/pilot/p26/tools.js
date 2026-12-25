(now) => {
    const suppliers = [
        { id: "S-104", name: "Van Dijk Gereedschap B.V.", city: "Tilburg", country: "NL", contactName: "Marieke van Dijk", email: "orders@vandijkgereedschap.example", phone: "+31 13 555 0142" },
        { id: "S-117", name: "Nordlicht Leuchten GmbH", city: "Bremen", country: "DE", contactName: "Torsten Behrens", email: "vertrieb@nordlicht-leuchten.example", phone: "+49 421 555 0177" },
        { id: "S-121", name: "Peeters Verpakking NV", city: "Mechelen", country: "BE", contactName: null, email: "info@peetersverpakking.example", phone: null },
        { id: "S-133", name: "Comercial Ibérica de Pinturas S.L.", city: "Valencia", country: "ES", contactName: "Lucía Marín", email: "pedidos@ibericapinturas.example", phone: "+34 960 555 018" },
        { id: "S-140", name: "Hansen Møbelbeslag A/S", city: "Odense", country: "DK", contactName: "Jens Hansen", email: "salg@hansenbeslag.example", phone: "+45 65 55 01 33" },
    ];
    const products = [
        ["GH-1120", "Garden hose 25 m", "Garden", "A-04-2", 3.1],
        ["GH-1135", "Hose connector set", "Garden", "A-04-5", 0.12],
        ["GH-1210", "Spray nozzle, brass", "Garden", "A-05-1", 0.21],
        ["GT-1410", "Pruning shears", "Garden", "A-07-3", 0.28],
        ["GT-1422", "Hand trowel", "Garden", "A-07-4", 0.24],
        ["GT-1424", "Hand rake", "Garden", "A-07-5", 0.26],
        ["LT-2001", "LED bulb E27 9 W", "Lighting", "C-01-1", 0.05],
        ["LT-2004", "LED bulb E14 5 W", "Lighting", "C-01-2", 0.03],
        ["LT-2050", "Outdoor wall lamp, black", "Lighting", "C-03-4", 1.4],
        ["LT-2061", "Solar path light", "Lighting", null, 0.35],
        ["PK-3001", "Moving box 60 l", "Packaging", "E-10-1", 0.7],
        ["PK-3010", "Packing tape 66 m", "Packaging", "E-11-2", 0.18],
        ["PK-3022", "Bubble wrap roll 100 m", "Packaging", "E-12-1", 4.6],
        ["PT-5001", "Wall paint white 10 l", "Paint", "B-02-1", 15.2],
        ["PT-5008", "Wood stain oak 2.5 l", "Paint", "B-02-6", 2.7],
        ["PT-5015", "Paint roller set", "Paint", "B-04-3", 0.45],
        ["PT-5020", "Masking tape 50 m", "Paint", "B-04-7", 0.16],
        ["HW-6003", "Drawer slide 450 mm", "Hardware", "D-06-2", 0.62],
        ["HW-6011", "Cabinet hinge, soft-close", "Hardware", "D-06-5", 0.11],
        ["HW-6017", "Cabinet handle 128 mm", "Hardware", "D-07-1", 0.08],
    ].map(([sku, name, category, location, weightKg], i) => ({ sku, name, ean: "871" + (2000000000 + i * 7919), category, location, weightKg }));
    const orders = [
        ["4500774", "S-117", "2026-03-30", "2026-04-14", "Femke Visser", "partially_received", [["LT-2001", 400, 1.35], ["LT-2004", 300, 1.1]]],
        ["4500777", "S-121", "2026-04-02", "2026-04-14", "Bram Jansen", "received", [["PK-3010", 360, 0.89]]],
        ["4500781", "S-104", "2026-04-01", "2026-04-15", "Bram Jansen", "partially_received", [["GH-1120", 120, 11.9], ["GH-1135", 300, 2.45], ["GH-1210", 150, 3.8]]],
        ["4500785", "S-117", "2026-04-01", "2026-04-15", "Femke Visser", "partially_received", [["LT-2001", 1000, 1.35], ["LT-2004", 600, 1.1], ["LT-2050", 80, 18.5], ["LT-2061", 200, 4.2]]],
        ["4500788", "S-121", "2026-04-07", "2026-04-15", "Bram Jansen", "received", [["PK-3001", 500, 1.05], ["PK-3010", 720, 0.89], ["PK-3022", 40, 21]]],
        ["4500790", "S-104", "2026-04-07", "2026-04-15", "Bram Jansen", "partially_received", [["GT-1410", 90, 7.6], ["GT-1422", 160, 2.95]]],
        ["4500793", "S-133", "2026-03-24", "2026-04-14", "Femke Visser", "received", [["PT-5001", 144, 22.4], ["PT-5008", 96, 13.75], ["PT-5015", 200, 3.6], ["PT-5020", 480, 1.2]]],
        ["4500796", "S-140", "2026-03-31", "2026-04-16", "Bram Jansen", "received", [["HW-6003", 250, 4.9], ["HW-6011", 1200, 0.98], ["HW-6017", 400, 1.65]]],
        ["4500799", "S-133", "2026-04-02", "2026-04-16", "Femke Visser", "partially_received", [["PT-5008", 48, 13.75], ["PT-5020", 240, 1.2]]],
    ].map(([poNumber, supplierId, orderedOn, expectedOn, buyer, status, lines]) => ({
        poNumber, supplierId, orderedOn, expectedOn, buyer, status,
        lines: lines.map(([sku, quantity, unitPrice], i) => ({ lineNumber: (i + 1) * 10, sku, quantity, unitPrice })),
    }));
    const receipts = [
        ["GR-90308", "4500774", "2026-04-14T07:20:00Z", "Dock 2", "Sanne de Boer", "NL-88120", [["LT-2001", 400, "L2609"], ["LT-2004", 240, "L2611"]]],
        ["GR-90309", "4500777", "2026-04-14T11:45:00Z", "Dock 1", "Youssef Amrani", null, [["PK-3010", 360, null]]],
        ["GR-90311", "4500781", "2026-04-15T05:50:00Z", "Dock 1", "Sanne de Boer", "VD-26-3341", [["GH-1120", 120, null], ["GH-1135", 288, null], ["GH-1210", 150, null]]],
        ["GR-90312", "4500785", "2026-04-15T06:35:00Z", "Dock 2", "Youssef Amrani", "NL-88164", [["LT-2001", 600, "L2612"], ["LT-2050", 80, null]]],
        ["GR-90313", "4500788", "2026-04-15T07:15:00Z", "Dock 3", "Sanne de Boer", "PV 20417", [["PK-3001", 500, null], ["PK-3010", 720, null], ["PK-3022", 40, null]]],
        ["GR-90314", "4500790", "2026-04-15T08:05:00Z", "Dock 1", "Sanne de Boer", "VD-26-3352", [["GT-1410", 90, null], ["GT-1422", 100, null], ["GT-1424", 60, null]]],
        ["GR-90315", "4500793", "2026-04-15T08:50:00Z", "Dock 2", "Youssef Amrani", "CIP-7781", [["PT-5001", 48, "W0326A"], ["PT-5001", 24, "W0326B"], ["PT-5008", 96, "OK0226"]]],
        ["GR-90316", "4500785", "2026-04-15T10:25:00Z", "Dock 2", "Youssef Amrani", "NL-88165", [["LT-2001", 400, "L2613"], ["LT-2004", 600, "L2611"]]],
        ["GR-90317", "4500796", "2026-04-15T11:40:00Z", "Dock 3", "Sanne de Boer", null, [["HW-6003", 250, null], ["HW-6011", 1200, null], ["HW-6017", 400, null]]],
        ["GR-90318", "4500793", "2026-04-15T13:10:00Z", "Dock 1", "Youssef Amrani", "CIP-7782", [["PT-5001", 72, "W0326B"], ["PT-5015", 210, null], ["PT-5020", 480, null]]],
        ["GR-90319", "4500799", "2026-04-16T05:55:00Z", "Dock 2", "Sanne de Boer", "CIP-7790", [["PT-5008", 48, "OK0326"], ["PT-5020", 200, null]]],
    ].map(([id, poNumber, receivedAt, dock, receivedBy, deliveryNoteNumber, lines]) => ({
        id, poNumber, receivedAt, dock, receivedBy, deliveryNoteNumber,
        lines: lines.map(([sku, quantity, lotNumber]) => ({ sku, quantity, lotNumber })),
    }));
    return {
        listGoodsReceipts({ date }) {
            return { receipts: receipts.filter(r => r.receivedAt.slice(0, 10) === date) };
        },
        getPurchaseOrder({ poNumber }) {
            const order = orders.find(o => o.poNumber === poNumber);
            if (!order) throw new Error("Purchase order not found: " + poNumber);
            return order;
        },
        getSupplier({ supplierId }) {
            const supplier = suppliers.find(s => s.id === supplierId);
            if (!supplier) throw new Error("Supplier not found: " + supplierId);
            return supplier;
        },
        getProducts({ skus }) {
            if (skus.length > 50) throw new Error("Too many SKUs: at most 50 per request");
            return { products: products.filter(p => skus.includes(p.sku)) };
        },
    };
}
