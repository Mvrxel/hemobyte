(now) => {
    const job = (id, title, customerName, address, status, startsOn, endsOn, crew) => ({
        id: id, title: title, customerName: customerName, address: address, status: status, startsOn: startsOn, endsOn: endsOn, crew: crew,
    });
    const jobs = [
        job("J-1041", "Bathroom refit", "Alan Whitby", "3 Quarry Lane", "done", "2026-07-13", "2026-07-24", ["Gary", "Piotr"]),
        job("J-1043", "New kitchen", "Leanne Cooper", "21 Mill Road", "done", "2026-07-27", "2026-08-07", ["Gary", "Piotr", "Sean"]),
        job("J-1046", "Shower room", "Ravi Menon", "Flat 2, 8 Castle Street", "done", "2026-08-10", "2026-08-19", ["Sean"]),
        job("J-1047", "Bathroom and landing", "Joan Tideswell", "40 Station Road", "in_progress", "2026-08-24", "2026-09-04", ["Gary", "Piotr"]),
        job("J-1051", "Bathroom refit", "Grace Okafor", "17 Hollybush Close", "planned", "2026-09-07", "2026-09-18", ["Gary", "Piotr"]),
        job("J-1053", "New kitchen worktops", "Martin Delaney", "5 The Paddocks", "planned", "2026-09-08", "2026-09-09", ["Sean"]),
        job("J-1055", "Bathroom refit", "Nicola Farrow", "62 Abbey View", "cancelled", "2026-09-09", "2026-09-18", ["Sean"]),
        job("J-1054", "Wet room", "Elwyn Pritchard", "Rose Cottage, Church Lane", "planned", "2026-09-10", "2026-09-22", ["Sean", "Mo"]),
        job("J-1056", "Downstairs cloakroom", "Dawn Hughes", "9 Priory Gardens", "planned", "2026-09-14", "2026-09-16", ["Mo"]),
        job("J-1057", "Hall kitchen", "St Anne's Church Hall", "St Anne's Road", "planned", "2026-09-15", "2026-09-25", ["Gary", "Mo"]),
        job("J-1058", "En-suite", "Carla Bianchi", "33 Orchard Rise", "planned", "2026-09-16", "2026-09-25", ["Piotr"]),
        job("J-1060", "New kitchen", "Stuart Lamb", "11 Weir Terrace", "planned", "2026-09-28", "2026-10-09", ["Gary", "Piotr", "Sean"]),
        job("J-1061", "Bathroom refit", "Mei Chung", "78 London Road", "planned", "2026-10-05", "2026-10-16", ["Mo", "Sean"]),
        job("J-1062", "Utility room", "Alan Whitby", "3 Quarry Lane", "planned", "2026-10-19", "2026-10-23", ["Piotr"]),
    ];
    const line = (description, unit, quantityOrdered, quantityReceived) => ({
        description: description, unit: unit, quantityOrdered: quantityOrdered, quantityReceived: quantityReceived,
    });
    const order = (number, jobId, supplierId, orderedOn, expectedOn, status, lines) => ({
        id: "PO-" + number, jobId: jobId, supplierId: supplierId, orderedOn: orderedOn, expectedOn: expectedOn, status: status, lines: lines,
    });
    const orders = [
        order(3327, "J-1061", "sup-04", "2026-09-02", null, "open", [line("Wall tile, sage 10x30", "pack", 16, 0), line("Grout, light grey 5 kg", "bag", 2, 0)]),
        order(3326, null, "sup-05", "2026-09-01", "2026-09-04", "open", [line("Silicone, white", "tube", 24, 0), line("Dust sheet", "piece", 10, 0)]),
        order(3325, "J-1057", "sup-01", "2026-09-01", "2026-09-11", "open", [line("Base unit 60 cm, white", "piece", 6, 0), line("Wall unit 60 cm, white", "piece", 4, 0), line("Worktop 3 m, oak effect", "piece", 2, 0)]),
        order(3324, "J-1060", "sup-01", "2026-08-31", "2026-09-22", "open", [line("Base unit 80 cm, navy", "piece", 5, 0), line("Tall larder unit, navy", "piece", 1, 0)]),
        order(3323, "J-1057", "sup-06", "2026-08-31", "2026-09-03", "delivered", [line("Commercial sink, double bowl", "piece", 1, 1), line("Lever tap", "piece", 2, 2)]),
        order(3321, "J-1056", "sup-03", "2026-08-28", "2026-09-02", "delivered", [line("Corner basin 45 cm", "piece", 1, 1), line("Close-coupled toilet", "piece", 1, 1)]),
        order(3320, "J-1058", "sup-04", "2026-08-27", "2026-09-02", "partly_delivered", [line("Floor tile, slate 60x60", "pack", 12, 8), line("Wall tile, chalk 30x60", "pack", 20, 20), line("Tile adhesive 20 kg", "bag", 6, 6)]),
        order(3319, "J-1055", "sup-03", "2026-08-26", "2026-09-07", "open", [line("Bath 1700 mm", "piece", 1, 0), line("Bath screen", "piece", 1, 0)]),
        order(3318, "J-1054", "sup-02", "2026-08-26", "2026-09-08", "open", [line("Wet room former 1200x900", "piece", 1, 0), line("Linear drain 800 mm", "piece", 1, 0), line("Tanking kit", "piece", 2, 0)]),
        order(3317, "J-1054", "sup-04", "2026-08-25", "2026-09-01", "delivered", [line("Anti-slip floor tile, grey", "pack", 9, 9), line("Tile adhesive 20 kg", "bag", 4, 4)]),
        order(3316, "J-1056", "sup-02", "2026-08-25", null, "cancelled", [line("Corner basin 40 cm", "piece", 1, 0), line("Close-coupled toilet", "piece", 1, 0)]),
        order(3315, "J-1054", "sup-06", "2026-08-25", "2026-09-04", "partly_delivered", [line("Thermostatic shower valve", "piece", 1, 1), line("Grab rail 60 cm, white", "piece", 3, 1), line("Fold-down shower seat", "piece", 1, 0)]),
        order(3313, "J-1053", "sup-01", "2026-08-24", "2026-09-01", "delivered", [line("Worktop 3 m, white quartz effect", "piece", 3, 3), line("Worktop joining kit", "piece", 2, 2)]),
        order(3311, "J-1058", "sup-03", "2026-08-21", "2026-08-28", "delivered", [line("Shower enclosure 900 mm", "piece", 1, 1), line("Wall-hung basin 50 cm", "piece", 1, 1)]),
        order(3308, "J-1051", "sup-03", "2026-08-20", "2026-09-01", "partly_delivered", [line("Bath 1600 mm", "piece", 1, 1), line("Vanity unit 80 cm, oak", "piece", 1, 0), line("Heated towel rail", "piece", 1, 1)]),
        order(3307, "J-1051", "sup-04", "2026-08-20", "2026-08-27", "delivered", [line("Wall tile, white gloss 20x40", "pack", 18, 18), line("Grout, white 5 kg", "bag", 2, 2)]),
        order(3304, "J-1047", "sup-04", "2026-08-14", "2026-08-21", "delivered", [line("Floor tile, sand 45x45", "pack", 10, 10)]),
        order(3303, "J-1047", "sup-03", "2026-08-14", "2026-09-04", "partly_delivered", [line("Close-coupled toilet", "piece", 1, 1), line("Mirror cabinet 60 cm", "piece", 1, 0)]),
        order(3299, "J-1046", "sup-02", "2026-07-30", "2026-08-06", "delivered", [line("Shower tray 1000x800", "piece", 1, 1), line("Shower panel 1000 mm", "piece", 2, 2)]),
        order(3296, "J-1043", "sup-01", "2026-07-15", "2026-07-24", "delivered", [line("Base unit 60 cm, grey", "piece", 7, 7), line("Worktop 3 m, granite effect", "piece", 3, 3)]),
        order(3295, null, "sup-05", "2026-07-14", "2026-07-16", "delivered", [line("Wood screws 4x40", "box", 12, 12)]),
        order(3291, "J-1041", "sup-03", "2026-07-01", "2026-07-09", "delivered", [line("Bath 1700 mm", "piece", 1, 1), line("Basin with pedestal", "piece", 1, 1)]),
    ];
    const suppliers = [
        { id: "sup-01", name: "Hartwell Kitchens Trade", contactName: "Debbie Shaw", phone: "01632 960114", email: "trade@hartwell.example" },
        { id: "sup-02", name: "Dryline Wet Rooms", contactName: "Imran Aziz", phone: "01632 960237", email: "orders@dryline.example" },
        { id: "sup-03", name: "Bridge Street Bathrooms", contactName: null, phone: "01632 960308", email: "sales@bridgestreet.example" },
        { id: "sup-04", name: "Tile & Stone Depot", contactName: "Kev Marlow", phone: "01632 960452", email: null },
        { id: "sup-05", name: "Fixings Online", contactName: null, phone: null, email: "help@fixings.example" },
        { id: "sup-06", name: "Avon Plumbing Supplies", contactName: "Trish Doyle", phone: "01632 960571", email: "counter@avonplumbing.example" },
    ];
    return {
        listJobs({ status }) {
            return jobs.filter(j => !status || j.status === status);
        },
        listPurchaseOrders({ jobId, status, page = 1 }) {
            const found = orders.filter(o => (!jobId || o.jobId === jobId) && (!status || o.status === status));
            return { orders: found.slice((page - 1) * 15, page * 15), nextPage: page * 15 < found.length ? page + 1 : null };
        },
        getSupplier({ id }) {
            const supplier = suppliers.find(s => s.id === id);
            if (!supplier) throw new Error("Unknown supplier " + id);
            return supplier;
        },
    };
}
