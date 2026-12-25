(now) => {
    // Order lines: [sku, description, unit, quantity, unitPrice, invoicedQuantity]
    const order = (number, supplierId, orderedOn, buyer, status, lines) => ({
        number, supplierId, orderedOn, buyer, status,
        lines: lines.map((l, i) => ({ line: i + 1, sku: l[0], description: l[1], unit: l[2], quantity: l[3], unitPrice: l[4], invoicedQuantity: l[5] })),
    });
    const orders = [
        order("PO-31022", "V-1043", "2026-06-08", "Carla Mendes", "closed", [["GLV-NIT-L", "Nitrile gloves L, box of 100", "box", 120, 11.4, 120]]),
        order("PO-31040", "V-1007", "2026-06-15", "Rob Whitaker", "open", [["PH-400", "Pump housing 4 in, cast iron", "each", 200, 84.5, 120]]),
        order("PO-31052", "V-1012", "2026-06-29", "Rob Whitaker", "open", [["HB-M12-60", "Hex bolt M12x60, box of 100", "box", 60, 23.8, 0], ["LW-M12", "Lock washer M12, box of 200", "box", 40, 9.15, 0]]),
        order("PO-31058", "V-1019", "2026-07-02", "Carla Mendes", "open", [["MS-150", "Mechanical seal 1.5 in", "each", 150, 41.2, 0], ["ORK-22", "O-ring kit 22 pcs", "kit", 300, 3.6, 0]]),
        order("PO-31061", "V-1021", "2026-07-06", "Rob Whitaker", "open", [["MTR-5HP", "Electric motor 5 HP, 1750 rpm", "each", 24, 612, 0]]),
        order("PO-31067", "V-1025", "2026-07-08", "Carla Mendes", "open", [["CTN-18", "Carton 18x12x10 double wall", "each", 1000, 1.85, 0]]),
        order("PO-31070", "V-1028", "2026-07-09", "Rob Whitaker", "open", [["PL-A36-05", "Steel plate A36 1/2 in, 4x8 ft", "sheet", 40, 310, 0], ["RB-1045-2", "Round bar 1045 2 in, 12 ft", "bar", 75, 48.4, 0]]),
        order("PO-31074", "V-1030", "2026-07-13", "Rob Whitaker", "open", [["BB-6205", "Ball bearing 6205-2RS", "each", 500, 6.75, 300], ["BB-6308", "Ball bearing 6308-2RS", "each", 200, 14.3, 0]]),
        order("PO-31079", "V-1033", "2026-07-16", "Carla Mendes", "open", [["EPX-P5", "Epoxy primer grey, 5 gal", "pail", 30, 142, 0]]),
        order("PO-31081", "V-1036", "2026-07-20", "Carla Mendes", "open", [["ARG-300", "Argon cylinder 300 cu ft", "cylinder", 18, 96, 0]]),
        order("PO-31085", "V-1040", "2026-07-21", "Rob Whitaker", "open", [["SLV-SS-2", "Shaft sleeve 316 SS, 2 in", "each", 90, 58.25, 0]]),
        order("PO-31088", "V-1025", "2026-07-27", "Carla Mendes", "open", [["TPE-3", "Packing tape 3 in, case of 24", "case", 50, 62.4, 0]]),
    ];

    const receipts = [];
    const receive = (purchaseOrderNumber, purchaseOrderLine, receivedOn, quantity, warehouse, postedBy) => {
        receipts.push({ id: "GR-" + (58210 + receipts.length * 4), purchaseOrderNumber, purchaseOrderLine, receivedOn, quantity, warehouse, postedBy });
    };
    receive("PO-31022", 1, "2026-06-17", 120, "Dayton B", "L. Okafor");
    receive("PO-31040", 1, "2026-07-06", 120, "Dayton A", "L. Okafor");
    receive("PO-31052", 1, "2026-07-14", 60, "Dayton A", "M. Sorensen");
    receive("PO-31052", 2, "2026-07-14", 40, "Dayton A", "M. Sorensen");
    receive("PO-31058", 2, "2026-07-20", 300, "Dayton B", "L. Okafor");
    receive("PO-31058", 1, "2026-07-20", 100, "Dayton B", "L. Okafor");
    receive("PO-31067", 1, "2026-07-21", 600, "Dayton B", "M. Sorensen");
    receive("PO-31074", 1, "2026-07-23", 300, "Dayton A", "M. Sorensen");
    receive("PO-31070", 1, "2026-07-27", 40, "Dayton A", "L. Okafor");
    receive("PO-31070", 2, "2026-07-27", 75, "Dayton A", "L. Okafor");
    receive("PO-31079", 1, "2026-07-28", 30, "Dayton B", "M. Sorensen");
    receive("PO-31040", 1, "2026-07-29", 80, "Dayton A", "L. Okafor");
    receive("PO-31067", 1, "2026-07-30", 400, "Dayton B", "M. Sorensen");
    receive("PO-31070", 1, "2026-07-31", -6, "Dayton A", "L. Okafor");
    receive("PO-31061", 1, "2026-08-03", 24, "Dayton A", "M. Sorensen");
    receive("PO-31085", 1, "2026-08-04", 45, "Dayton A", "L. Okafor");
    receive("PO-31074", 1, "2026-08-05", 150, "Dayton A", "M. Sorensen");
    receive("PO-31074", 2, "2026-08-05", 200, "Dayton A", "M. Sorensen");
    receive("PO-31085", 1, "2026-08-11", 45, "Dayton A", "L. Okafor");
    receive("PO-31088", 1, "2026-08-13", 50, "Dayton B", "M. Sorensen");

    // Invoice lines: [purchaseOrderLine, description, quantity, unitPrice]
    const invoices = [];
    const bill = (id, supplierId, supplierName, supplierInvoiceNumber, purchaseOrderNumber, invoiceDate, dueDate, status, freight, lines) => {
        let cents = Math.round(freight * 100);
        const full = lines.map((l, i) => {
            const amount = Math.round(l[2] * l[3] * 100);
            cents += amount;
            return { line: i + 1, purchaseOrderLine: l[0], description: l[1], quantity: l[2], unitPrice: l[3], amount: amount / 100 };
        });
        invoices.push({ id, supplierId, supplierName, supplierInvoiceNumber, purchaseOrderNumber, invoiceDate, dueDate, status, freight, total: cents / 100, lines: full });
    };
    bill("AP-77031", "V-1043", "Redfern Safety Products", "RSP-4410", "PO-31022", "2026-06-18", "2026-07-18", "paid", 0, [[1, "Nitrile gloves L", 120, 11.4]]);
    bill("AP-77064", "V-1007", "Kestrel Castings Inc.", "K-20931", "PO-31040", "2026-07-07", "2026-08-06", "paid", 210, [[1, "Pump housing 4 in", 120, 84.5]]);
    bill("AP-77085", "V-1012", "Ohio Valley Fasteners", "559120", "PO-31052", "2026-07-16", "2026-08-30", "waiting_for_approval", 38.5, [[1, "Hex bolt M12x60 /100", 60, 23.8], [2, "Lock washer M12 /200", 40, 9.15]]);
    bill("AP-77090", "V-1030", "Vantage Bearing Supply", "VB-11872", "PO-31074", "2026-07-24", "2026-08-23", "approved", 0, [[1, "Bearing 6205-2RS", 300, 6.75]]);
    bill("AP-77093", "V-1019", "Brandt Seal Company", "BSC 80417", "PO-31058", "2026-07-24", "2026-08-23", "waiting_for_approval", 0, [[1, "Mech. seal 1.5\"", 150, 41.2], [2, "O-ring kit", 300, 3.6]]);
    bill("AP-77097", "V-1028", "Merritt Steel Supply", "M-66204", "PO-31070", "2026-07-28", "2026-08-27", "waiting_for_approval", 340, [[1, "A36 plate 1/2\" 4x8", 40, 310], [2, "1045 round bar 2\"", 75, 47.9]]);
    bill("AP-77101", "V-1033", "Apex Industrial Coatings", "AIC-2207", "PO-31079", "2026-07-29", "2026-08-28", "waiting_for_approval", 85, [[1, "Epoxy primer grey 5 gal", 30, 142]]);
    bill("AP-77102", "V-1007", "Kestrel Castings Inc.", "K-21044", "PO-31040", "2026-07-30", "2026-08-29", "waiting_for_approval", 165, [[1, "Pump housing 4 in", 80, 84.5]]);
    bill("AP-77106", "V-1025", "Tri-County Packaging", "118-0932", "PO-31067", "2026-07-31", "2026-08-30", "waiting_for_approval", 0, [[1, "Carton 18x12x10 DW", 1000, 1.88]]);
    bill("AP-77109", "V-1043", "Redfern Safety Products", "RSP-4467", null, "2026-08-03", "2026-09-02", "rejected", 0, [[null, "Safety training DVD set", 1, 389]]);
    bill("AP-77112", "V-1021", "Lakeside Electric Motors", "LEM-3390", "PO-31061", "2026-08-04", "2026-09-03", "waiting_for_approval", 420, [[1, "Motor 5 HP 1750 rpm", 24, 635.5]]);
    bill("AP-77115", "V-1030", "Vantage Bearing Supply", "VB-11968", "PO-31074", "2026-08-06", "2026-09-05", "waiting_for_approval", 0, [[1, "Bearing 6205-2RS", 200, 6.75], [2, "Bearing 6308-2RS", 200, 15.1]]);
    bill("AP-77118", "V-1048", "Shoreline Calibration Services", "2026-0718", null, "2026-08-07", "2026-09-06", "waiting_for_approval", 0, [[null, "On-site calibration, test bench 2 and 3", 1, 1480]]);
    bill("AP-77121", "V-1036", "Hollis Industrial Gas", "HG 90155", "PO-31081", "2026-08-10", "2026-09-09", "waiting_for_approval", 45, [[1, "Argon 300 cf", 18, 96]]);
    bill("AP-77124", "V-1040", "Quincy Machine Works", "Q-7781", "PO-31085", "2026-08-12", "2026-09-11", "waiting_for_approval", 60, [[1, "Sleeve 316SS 2 in", 90, 59.3]]);

    return {
        listInvoices({ status, supplierId } = {}) {
            return { invoices: invoices.filter(i => (!status || i.status === status) && (!supplierId || i.supplierId === supplierId)) };
        },
        getPurchaseOrder({ number }) {
            const found = orders.find(o => o.number === number);
            if (!found) throw new Error("Purchase order not found: " + number);
            return found;
        },
        listGoodsReceipts({ purchaseOrderNumber }) {
            if (!orders.find(o => o.number === purchaseOrderNumber)) throw new Error("Purchase order not found: " + purchaseOrderNumber);
            return { receipts: receipts.filter(r => r.purchaseOrderNumber === purchaseOrderNumber) };
        },
    };
}
