(now) => {
    const suppliers = [
        { id: "SUP-0142", name: "Lennox Laboratory Supplies", city: "Dublin", country: "IE", contractNumber: "FW-2024-011", status: "active" },
        { id: "SUP-0317", name: "Labcore Scientific Ireland Ltd", city: "Limerick", country: "IE", contractNumber: "FW-2025-004", status: "active" },
        { id: "SUP-0360", name: "Corrib Office Interiors", city: "Galway", country: "IE", contractNumber: null, status: "active" },
        { id: "SUP-0405", name: "Medray Scientific", city: "Cork", country: "IE", contractNumber: null, status: "blocked" },
    ];

    const orders = [
        ["PO-26-08622", "SUP-0317", "School of Chemistry", "Nitrile gloves, 40 boxes", "2026-11-05", null, 286.00, "open"],
        ["PO-26-08617", "SUP-0360", "Registry", "Desk screens", "2026-11-04", null, 1140.00, "open"],
        ["PO-26-08609", "SUP-0317", "Marine Science", "Filter papers and funnels", "2026-11-02", null, 412.35, "open"],
        ["PO-26-08588", "SUP-0317", "School of Medicine", "Pipette tips 200 µl", "2026-10-30", "2026-11-05", 738.20, "delivered"],
        ["PO-26-08580", "SUP-0142", "School of Chemistry", "Solvent cabinet", "2026-10-29", null, 1985.00, "open"],
        ["PO-26-08571", "SUP-0317", "Biochemistry", "Benchtop centrifuge", "2026-10-28", null, 3460.00, "open"],
        ["PO-26-08544", "SUP-0317", "School of Physics", "Magnetic stirrers, 6 pcs", "2026-10-22", "2026-11-03", 1074.00, "delivered"],
        ["PO-26-08537", "SUP-0317", "Biochemistry", "Agar plates", "2026-10-20", "2026-10-28", 195.60, "delivered"],
        ["PO-26-08501", "SUP-0317", "School of Medicine", "Sharps containers", "2026-10-14", "2026-10-21", 322.80, "delivered"],
        ["PO-26-08490", "SUP-0142", "Marine Science", "Sample bottles 500 ml", "2026-10-13", "2026-10-27", 264.00, "delivered"],
        ["PO-26-08466", "SUP-0317", "School of Chemistry", "Glassware set", "2026-10-09", "2026-10-15", 890.45, "delivered"],
        ["PO-26-08419", "SUP-0317", "School of Physics", "Vacuum pump oil and seals", "2026-10-02", "2026-10-19", 517.90, "delivered"],
        ["PO-26-08402", "SUP-0317", "Marine Science", "pH electrodes", "2026-09-30", "2026-10-06", 648.00, "delivered"],
        ["PO-26-08377", "SUP-0360", "Library", "Shelving bay", "2026-09-28", "2026-10-16", 2310.00, "delivered"],
        ["PO-26-08356", "SUP-0317", "Biochemistry", "Water bath 12 l", "2026-09-23", null, 1120.00, "cancelled"],
        ["PO-26-08331", "SUP-0317", "School of Medicine", "Microscope slides, 50 packs", "2026-09-18", "2026-09-28", 415.00, "delivered"],
        ["PO-26-08290", "SUP-0317", "School of Chemistry", "Safety goggles, 60 pcs", "2026-09-14", "2026-09-17", 354.00, "delivered"],
        ["PO-26-08262", "SUP-0142", "Biochemistry", "PCR tubes", "2026-09-10", "2026-09-15", 178.40, "delivered"],
        ["PO-26-08247", "SUP-0317", "Biochemistry", "Freezer racks", "2026-09-08", "2026-09-18", 1266.00, "delivered"],
        ["PO-26-08219", "SUP-0317", "Marine Science", "Conductivity meter", "2026-09-03", "2026-09-10", 975.00, "delivered"],
        ["PO-26-08203", "SUP-0317", "School of Medicine", "Lab coats, 80 pcs", "2026-09-01", "2026-09-07", 1520.00, "delivered"],
        ["PO-26-08160", "SUP-0317", "School of Physics", "Digital balance", "2026-08-27", "2026-09-03", 1890.00, "delivered"],
        ["PO-26-08114", "SUP-0317", "School of Chemistry", "Fume cupboard filters", "2026-08-19", "2026-08-31", 2045.00, "delivered"],
        ["PO-26-08071", "SUP-0360", "Student Services", "Notice boards", "2026-08-11", "2026-08-25", 430.00, "delivered"],
    ].map(([id, supplierId, unit, description, orderedOn, deliveredOn, netAmount, status]) =>
        ({ id, supplierId, unit, description, orderedOn, deliveredOn, netAmount, status }));

    const holidays = {
        2026: [
            { date: "2026-01-01", name: "New Year's Day" },
            { date: "2026-02-02", name: "St Brigid's Day" },
            { date: "2026-03-17", name: "St Patrick's Day" },
            { date: "2026-04-06", name: "Easter Monday" },
            { date: "2026-05-04", name: "May Day" },
            { date: "2026-06-01", name: "June Holiday" },
            { date: "2026-08-03", name: "August Holiday" },
            { date: "2026-10-26", name: "October Holiday" },
            { date: "2026-12-25", name: "Christmas Day" },
            { date: "2026-12-26", name: "St Stephen's Day" },
        ],
    };

    return {
        searchSuppliers({ name }) {
            return suppliers.filter(s => s.name.toLowerCase().includes(name.toLowerCase()));
        },
        listPurchaseOrders({ supplierId, status, orderedFrom, orderedTo, cursor }) {
            const found = orders.filter(o =>
                (!supplierId || o.supplierId === supplierId) &&
                (!status || o.status === status) &&
                (!orderedFrom || o.orderedOn >= orderedFrom) &&
                (!orderedTo || o.orderedOn <= orderedTo));
            const start = cursor ? Number(cursor.replace("after-", "")) : 0;
            const end = start + 10;
            return { orders: found.slice(start, end), nextCursor: end < found.length ? "after-" + end : null };
        },
        listPublicHolidays({ year }) {
            if (!holidays[year]) throw new Error("No holiday calendar for " + year);
            return holidays[year];
        },
    };
}
