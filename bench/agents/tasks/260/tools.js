(now) => {
    const products = [
        { sku: "KH-30417", name: "Lund carafe 0.5 l", price: 179, active: true },
        { sku: "KH-30418", name: "Lund carafe 1 l", price: 229, active: true },
        { sku: "KH-30420", name: "Lund water glasses, set of 4", price: 199, active: true },
        { sku: "KH-30105", name: "Lund tray, oak", price: 249, active: false },
        { sku: "KH-41230", name: "Skagen linen napkins, set of 4", price: 149, active: true },
    ];
    const customers = [
        ["C-17310", "Else Marie Toft", null, "+45 32 00 41 07", "2017-02-14"],
        ["C-18836", "Karsten Juhl, Restaurant Havnen", "indkob@restauranthavnen.example", "+45 32 00 41 55", "2019-05-03"],
        ["C-19411", "Lars Overgaard", "lars.overgaard@nordpost.example", null, "2021-11-26"],
        ["C-19852", "Poul Bertelsen", null, "+45 32 00 41 29", "2022-09-08"],
        ["C-20114", "Mette Holm", "mette.holm@nordpost.example", "+45 32 00 41 60", "2023-03-19"],
        ["C-20377", "Jonas Kristensen", "jonas.kristensen@fjordmail.example", null, "2023-12-02"],
        ["C-20560", "Sofie Dahl", "sofie.dahl@fjordmail.example", "+45 32 00 41 83", "2024-06-11"],
        ["C-20688", "Nadia Rahimi", "nadia.rahimi@nordpost.example", null, "2025-01-30"],
        ["C-20702", "Henrik Munk", "henrik.munk@fjordmail.example", "+45 32 00 41 12", "2025-02-17"],
        ["C-20845", "Camilla Friis", "camilla.friis@nordpost.example", null, "2025-08-05"],
    ].map(([id, name, email, phone, customerSince]) => ({ id, name, email, phone, customerSince }));
    // Order, day, customer or guest, address, total.
    const orders = [
        ["558117", "2026-04-20", "C-20845", null, "Camilla Friis", "Søndergade 14", "8600", "Silkeborg", 229],
        ["558126", "2026-04-22", null, ["Troels Winther", "troels.winther@fjordmail.example"], "Troels Winther", "Vestergade 3", "5000", "Odense C", 458],
        ["558139", "2026-04-27", "C-19411", null, "Lars Overgaard", "Bakkevej 21", "4000", "Roskilde", 229],
        ["558150", "2026-04-30", "C-20560", null, "Sofie Dahl", "Nørregade 52, 2. th", "1165", "København K", 408],
        ["558204", "2026-05-08", "C-20377", null, "Jonas Kristensen", "Skovbrynet 8", "8210", "Aarhus V", 229],
        ["558231", "2026-05-12", "C-20114", null, "Mette Holm", "Strandvejen 105", "2900", "Hellerup", 428],
        ["558240", "2026-05-13", "C-20377", null, "Jonas Kristensen", "Skovbrynet 8", "8210", "Aarhus V", 458],
        ["558252", "2026-05-15", null, ["Ingrid Lauritsen", "ingrid.lauritsen@nordpost.example"], "Ingrid Lauritsen", "Kirkestræde 6", "4600", "Køge", 229],
        ["558263", "2026-05-18", "C-19852", null, "Poul Bertelsen", "Møllevej 33", "7700", "Thisted", 229],
        ["558277", "2026-05-20", "C-20560", null, "Sofie Dahl", "Nørregade 52, 2. th", "1165", "København K", 229],
        ["558284", "2026-05-22", "C-20114", null, "Astrid Holm", "Lindevænget 12", "3400", "Hillerød", 458],
        ["558290", "2026-05-26", "C-18836", null, "Restaurant Havnen ApS", "Havnegade 2", "6700", "Esbjerg", 5136],
        ["558301", "2026-05-28", null, ["Viggo Lund", "viggo.lund@fjordmail.example"], "Viggo Lund", "Ågade 71", "9000", "Aalborg", 229],
        ["558316", "2026-06-02", "C-20688", null, "Nadia Rahimi", "Amagerbrogade 188, 4. tv", "2300", "København S", 229],
        ["558322", "2026-06-04", "C-20702", null, "Henrik Munk", "Egevej 9", "7100", "Vejle", 458],
        ["558335", "2026-06-09", "C-17310", null, "Else Marie Toft", "Præstegårdsvej 4", "5970", "Ærøskøbing", 458],
        ["558347", "2026-06-11", null, ["Birgitte Skov", "birgitte.skov@nordpost.example"], "Birgitte Skov", "Rosenvej 27", "8700", "Horsens", 378],
        ["558368", "2026-06-16", "C-19411", null, "Lars Overgaard", "Bakkevej 21", "4000", "Roskilde", 229],
        ["558402", "2026-06-24", "C-20845", null, "Camilla Friis", "Søndergade 14", "8600", "Silkeborg", 458],
        ["558419", "2026-06-29", null, ["Rasmus Bay", "rasmus.bay@fjordmail.example"], "Rasmus Bay", "Kystvejen 40", "8000", "Aarhus C", 179],
    ].map(([id, day, customerId, guest, name, street, postalCode, city, total]) => ({
        id,
        placedAt: day + "T10:30:00Z",
        customerId,
        guest: guest ? { name: guest[0], email: guest[1] } : null,
        shippingAddress: { name, street, postalCode, city },
        total,
    }));
    const shipments = [
        ["SP-90311", "558117", "2026-04-21", "delivered", [["KH-30418", "L2603-C", 1]]],
        ["SP-90325", "558126", "2026-04-23", "delivered", [["KH-30418", "L2603-C", 2]]],
        ["SP-90340", "558139", "2026-04-28", "delivered", [["KH-30418", "L2604-A", 1]]],
        ["SP-90352", "558150", "2026-05-01", "delivered", [["KH-30420", null, 1], ["KH-30105", null, 1]]],
        ["SP-90418", "558204", "2026-05-11", "delivered", [["KH-30418", "L2604-A", 1]]],
        ["SP-90447", "558231", "2026-05-13", "delivered", [["KH-30418", "L2604-B", 1], ["KH-30420", null, 1]]],
        ["SP-90459", "558240", "2026-05-14", "delivered", [["KH-30418", "L2604-B", 2]]],
        ["SP-90470", "558252", "2026-05-18", "delivered", [["KH-30418", "L2604-B", 1]]],
        ["SP-90482", "558263", "2026-05-19", "delivered", [["KH-30418", "L2604-B", 1]]],
        ["SP-90496", "558277", "2026-05-21", "delivered", [["KH-30418", "L2604-B", 1]]],
        ["SP-90503", "558284", "2026-05-26", "delivered", [["KH-30418", "L2604-B", 2]]],
        ["SP-90511", "558290", "2026-05-27", "delivered", [["KH-30418", "L2604-B", 12], ["KH-30420", null, 12]]],
        ["SP-90529", "558301", "2026-05-29", "undeliverable", [["KH-30418", "L2604-B", 1]]],
        ["SP-90544", "558316", "2026-06-03", "delivered", [["KH-30418", "L2604-B", 1]]],
        ["SP-90550", "558322", "2026-06-05", "delivered", [["KH-30418", "L2604-A", 1], ["KH-30418", "L2604-B", 1]]],
        ["SP-90568", "558335", "2026-06-10", "delivered", [["KH-30418", "L2604-B", 2]]],
        ["SP-90577", "558347", "2026-06-12", "delivered", [["KH-30418", "L2604-B", 1], ["KH-41230", null, 1]]],
        ["SP-90601", "558368", "2026-06-17", "delivered", [["KH-30418", "L2606-A", 1]]],
        ["SP-90639", "558402", "2026-06-25", "delivered", [["KH-30418", "L2606-A", 2]]],
        ["SP-90655", "558419", "2026-06-30", "delivered", [["KH-30417", "S2605-A", 1]]],
    ].map(([id, orderId, day, status, items]) => ({
        id,
        orderId,
        shippedAt: day + "T14:00:00Z",
        status,
        items: items.map(([sku, batch, quantity]) => ({ sku, batch, quantity })),
    }));
    const returns = [
        ["R-6120", "558126", "KH-30418", 1, "received", "Ordered one too many", "2026-05-06T09:12:00Z"],
        ["R-6188", "558277", "KH-30418", 1, "received", "Handle came off when washing up", "2026-06-02T08:40:00Z"],
        ["R-6203", "558290", "KH-30420", 2, "received", "Chipped on arrival", "2026-06-08T10:05:00Z"],
        ["R-6217", "558240", "KH-30418", 1, "received", "Crack in the handle", "2026-06-15T11:31:00Z"],
        ["R-6309", "558316", "KH-30418", 1, "announced", "Crack in the handle", "2026-08-13T18:22:00Z"],
    ].map(([id, orderId, sku, quantity, status, reason, updatedAt]) => ({ id, orderId, sku, quantity, status, reason, updatedAt }));
    return {
        searchProducts({ query }) {
            return products.filter(p => p.name.toLowerCase().includes(query.trim().toLowerCase()));
        },
        listShipments({ sku, page = 1 }) {
            const found = shipments.filter(s => !sku || s.items.some(i => i.sku === sku));
            return { shipments: found.slice((page - 1) * 10, page * 10), page, totalPages: Math.ceil(found.length / 10) };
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
        listReturns({ orderId, sku }) {
            return returns.filter(r => (!orderId || r.orderId === orderId) && (!sku || r.sku === sku));
        },
    };
}
