(now) => {
    const products = {
        "NL-MOON": ["Night light Moon", 34],
        "NL-FOX": ["Night light Fox", 36],
        "BAT-AA4": ["Rechargeable batteries AA, set of 4", 12.5],
        "MOB-STAR": ["Mobile Little Stars", 28],
        "GIFT-BOX": ["Gift box", 4],
    };

    // number, placed, channel, first name, last name, email, phone, city, lines [sku, ordered, returned]
    const orders = [
        [5098, "2026-09-10", "web", "Ruben", "Castell", "ruben.castell@post.example", null, "Bregenz", [["NL-MOON", 1, 0]]],
        [5099, "2026-09-10", "web", "Vera", "Zimmermann", "vera.zimmermann@post.example", "+43 664 5550 199", "Wels", [["NL-MOON", 1, 0], ["GIFT-BOX", 1, 0]]],
        [5102, "2026-09-14", "web", "Marlene", "Fuchs", "marlene.fuchs@post.example", "+43 664 5550 102", "Graz", [["NL-MOON", 1, 0]]],
        [5104, "2026-09-14", "web", "Tobias", "Reiter", "tobias@reiter.example", null, "Linz", [["NL-MOON", 1, 0], ["BAT-AA4", 1, 0]]],
        [5105, "2026-09-15", "web", "Hedda", "Voss", "hedda.voss@mail.example", null, "Kiel", [["NL-FOX", 1, 0]]],
        [5107, "2026-09-16", "web", "Agnes", "Lindner", "agnes.lindner@mail.example", "+49 151 5550 107", "Passau", [["NL-MOON", 2, 0]]],
        [5109, "2026-09-17", "web", "Karim", "Haddad", "karim.haddad@mail.example", null, "Vienna", [["NL-MOON", 1, 0], ["GIFT-BOX", 1, 0]]],
        [5110, "2026-09-17", "web", "Birgit", "Sommer", "birgit.sommer@post.example", "+43 664 5550 110", "Salzburg", [["NL-MOON", 1, 1]]],
        [5113, "2026-09-18", "web", "Elif", "Yildiz", "elif.yildiz@mail.example", null, "Vienna", [["NL-MOON", 1, 0]]],
        [5115, "2026-09-19", "phone", "Johanna", "Pichler", null, "+43 664 5550 115", "Hallein", [["NL-MOON", 1, 0], ["BAT-AA4", 1, 0]]],
        [5118, "2026-09-20", "web", "Oskar", "Nyman", "oskar.nyman@post.example", null, "Malmo", [["NL-MOON", 1, 0]]],
        [5121, "2026-09-21", "web", "Greta", "Winkler", "greta.winkler@mail.example", "+43 664 5550 121", "Steyr", [["NL-MOON", 1, 0]]],
        [5122, "2026-09-22", "web", "Marlene", "Fuchs", "Marlene.Fuchs@post.example", "+43 664 5550 102", "Graz", [["NL-MOON", 1, 0], ["GIFT-BOX", 1, 0]]],
        [5125, "2026-09-23", "web", "Sofia", "Marchetti", "sofia.marchetti@posta.example", null, "Bolzano", [["NL-MOON", 1, 0], ["MOB-STAR", 1, 0]]],
        [5127, "2026-09-24", "web", "Daniel", "Gruber", "daniel.gruber@old-provider.example", "+43 664 5550 127", "Villach", [["NL-MOON", 1, 0]]],
        [5130, "2026-09-25", "web", "Nina", "Kowalczyk", "nina.kowalczyk@mail.example", "+49 151 5550 130", "Leipzig", [["NL-MOON", 1, 0]]],
        [5131, "2026-09-26", "web", "Paul", "Egger", "paul.egger@post.example", null, "Innsbruck", [["NL-MOON", 2, 1]]],
        [5134, "2026-09-27", "web", "Helene", "Baumann", "helene.baumann@post.example", "+43 664 5550 134", "Krems", [["NL-MOON", 1, 0]]],
        [5136, "2026-09-28", "web", "Amira", "Saleh", "amira.saleh@mail.example", null, "Munich", [["NL-MOON", 1, 0]]],
        [5138, "2026-09-28", "phone", "Lukas", "Steiner", "lukas@steiner-holz.example", "+43 664 5550 138", "Lienz", [["NL-MOON", 1, 0], ["BAT-AA4", 1, 1]]],
        [5141, "2026-09-30", "web", "Wren", "Hughes", "wren.hughes@post.example", null, "Bristol", [["NL-MOON", 1, 0]]],
        [5143, "2026-10-01", "web", "Theresa", "Auer", "theresa.auer@mail.example", "+43 664 5550 143", "Vienna", [["NL-MOON", 1, 1], ["MOB-STAR", 1, 0]]],
        [5146, "2026-10-02", "web", "Mikael", "Lund", "mikael.lund@post.example", null, "Aarhus", [["NL-MOON", 1, 0]]],
        [5149, "2026-10-03", "web", "Clara", "Hofer", "clara.hofer@post.example", null, "Baden", [["NL-MOON", 1, 0], ["GIFT-BOX", 1, 0]]],
        [5150, "2026-10-04", "web", "Ines", "Carvalho", "ines.carvalho@post.example", null, "Porto", [["NL-MOON", 2, 0]]],
        [5152, "2026-10-06", "web", "Jakob", "Thaler", "jakob.thaler@mail.example", null, "Merano", [["NL-MOON", 1, 0]]],
        [5153, "2026-10-07", "web", "Edith", "Brunner", "edith.brunner@post.example", "+43 664 5550 153", "Leoben", [["NL-MOON", 1, 0]]],
    ].map(([number, placedOn, channel, firstName, lastName, email, phone, city, lines]) => ({
        orderNumber: "A-" + number, placedOn, channel, customer: { firstName, lastName, email, phone, city },
        lines: lines.map(([sku, quantity, returnedQuantity]) => ({ sku, name: products[sku][0], quantity, returnedQuantity, unitPrice: products[sku][1] })),
    }));

    const shipments = (first, last, shippedOn) => orders
        .filter(o => o.orderNumber >= first && o.orderNumber <= last && o.lines.some(l => l.sku === "NL-MOON"))
        .map((o, i) => ({ orderNumber: o.orderNumber, quantity: o.lines.find(l => l.sku === "NL-MOON").quantity, shippedOn: shippedOn[Math.floor(i / 6)] }));
    const lots = [
        { lotNumber: "NL-2608", sku: "NL-MOON", productName: "Night light Moon", producedOn: "2026-08-19", quantityMade: 60, quantityInStock: 0, shipments: shipments("A-5098", "A-5099", ["2026-09-11"]) },
        { lotNumber: "NL-2609", sku: "NL-MOON", productName: "Night light Moon", producedOn: "2026-09-08", quantityMade: 60, quantityInStock: 34, shipments: shipments("A-5102", "A-5150", ["2026-09-21", "2026-09-28", "2026-10-02", "2026-10-06"]) },
        { lotNumber: "NL-2610", sku: "NL-MOON", productName: "Night light Moon", producedOn: "2026-10-05", quantityMade: 60, quantityInStock: 58, shipments: shipments("A-5152", "A-5153", ["2026-10-08"]) },
    ];

    // id, subject, name, email, order, tags, status, created
    const tickets = [
        [918, "Cover fell off, batteries on the floor", "Clara Hofer", "clara.hofer@post.example", "A-5149", ["battery cover"], "open", "2026-10-13T18:22:00Z"],
        [917, "Delivery to Norway?", "Astrid Moen", "astrid.moen@post.example", null, ["delivery"], "open", "2026-10-13T09:40:00Z"],
        [915, "Night light opened by itself", "H. Baumann", "h.baumann@kanzlei-krems.example", "A-5134", ["battery cover", "urgent"], "open", "2026-10-12T14:05:00Z"],
        [912, "Return A-5143", "Theresa Auer", "theresa.auer@mail.example", "A-5143", ["return"], "closed", "2026-10-09T07:31:00Z"],
        [911, "Loose lid", "Greta Winkler", "greta.winkler@mail.example", null, ["battery cover"], "closed", "2026-10-08T16:48:00Z"],
        [909, "Parcel left with the neighbour", "Elif Yildiz", "elif.yildiz@mail.example", "A-5113", ["delivery"], "closed", "2026-10-06T11:12:00Z"],
        [906, "Wrong batteries", "Lukas Steiner", "lukas@steiner-holz.example", "A-5138", ["return"], "closed", "2026-10-05T08:27:00Z"],
        [903, "Return of one night light", "Paul Egger", "paul.egger@post.example", "A-5131", ["return"], "closed", "2026-10-02T12:53:00Z"],
        [901, "Does the fox come in blue?", "Hedda Voss", "hedda.voss@mail.example", "A-5105", ["question"], "closed", "2026-09-29T19:36:00Z"],
        [898, "Return A-5110", "Birgit Sommer", "birgit.sommer@post.example", "A-5110", ["return"], "closed", "2026-09-28T10:19:00Z"],
        [890, "Cover is hard to open", "Ruben Castell", "ruben.castell@post.example", "A-5098", ["battery cover"], "closed", "2026-09-16T15:44:00Z"],
    ].map(([number, subject, name, email, orderNumber, tags, status, createdAt]) => ({ id: "TK-" + number, subject, from: { name, email }, orderNumber, tags, status, createdAt }));

    let tries = 0;

    return {
        getLot({ lotNumber }) {
            const lot = lots.find(l => l.lotNumber === lotNumber);
            if (!lot) throw new Error("Lot not found: " + lotNumber);
            return lot;
        },
        getOrders({ orderNumbers }) {
            if (orderNumbers.length > 10) throw new Error("At most 10 order numbers at a time");
            return {
                orders: orderNumbers.map(number => {
                    const order = orders.find(o => o.orderNumber === number);
                    if (!order) throw new Error("Order not found: " + number);
                    return order;
                }),
            };
        },
        listTickets({ tag, status, page = 1 }) {
            const found = tickets.filter(t => (!tag || t.tags.indexOf(tag) >= 0) && (!status || t.status === status));
            return { tickets: found.slice((page - 1) * 20, page * 20), nextPage: page * 20 < found.length ? page + 1 : null };
        },
        sendEmail({ to }) {
            tries += 1;
            if (!to || !to.includes("@")) throw new Error("Invalid address: " + to);
            if (tries === 4 || tries === 11) throw new Error("Too many requests, try again");
            if (to.toLowerCase().endsWith("@old-provider.example")) throw new Error("Mailbox does not exist");
            return { messageId: "msg_" + (70400 + tries), to };
        },
    };
}
