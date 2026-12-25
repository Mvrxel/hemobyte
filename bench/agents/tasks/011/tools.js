(now) => {
    const people = [
        ["Annika Brandt", "Lindenstraße 14", "22767", "Hamburg"],
        ["Tobias Reuter", "Am Stadtpark 3", "90409", "Nürnberg"],
        ["Sabine Kortmann", "Hauptstraße 88", "48143", "Münster"],
        ["Jan Petersen", "Deichweg 7a", "25813", "Husum"],
        ["Miriam Vogt", "Goethestraße 21", "04109", "Leipzig"],
        ["Henrik Paulsen", "Fährstraße 5", "24937", "Flensburg"],
        ["Carla Weigand", "Bergstraße 60", "69115", "Heidelberg"],
        ["Dirk Ahlers", "Moorweg 12", "26121", "Oldenburg"],
        ["Luisa Hartung", "Kastanienallee 40", "10119", "Berlin"],
        ["Friederike Nolte", "Rosenweg 9", "37073", "Göttingen"],
        ["Ole Matthiesen", "Hafenstraße 31", "24103", "Kiel"],
        ["Birgit Sommer", "Schulstraße 2", "79098", "Freiburg"],
        ["Kemal Aydin", "Venloer Straße 215", "50823", "Köln"],
        ["Greta Lorenz", "Am Mühlenteich", "21465", "Reinbek"],
        ["Pascal Dietz", "Marktplatz 6", "35037", "Marburg"],
        ["Ulrike Janssen", "Osterstraße 77", "20259", "Hamburg"],
        ["Moritz Engel", "Wilhelmstraße 18", "72074", "Tübingen"],
        ["Helga Schuster", "Birkenweg 4", "31134", "Hildesheim"],
        ["Nadine Kruse", "Bahnhofstraße 52", "23552", "Lübeck"],
        ["Stefan Oelke", "Kirchgasse 11", "99084", "Erfurt"],
        ["Yvonne Marx", "Rheinufer 23", "53111", "Bonn"],
        ["Till Grothe", "Elbchaussee 140", "2276", "Hamburg"],
        ["Marlene Fuchs", "Gartenstraße 35", "76133", "Karlsruhe"],
        ["Bernd Wiechert", "Industrieweg 8", "49074", "Osnabrück"],
        ["Svenja Harms", "Norderstraße 16", "26789", "Leer"],
        ["Paul Eberle", "Seestraße 101", "78464", "Konstanz"],
        ["Irina Wolff", "Schillerstraße 27", "60313", "Frankfurt am Main"],
        ["Claas Behrens", "Dorfstraße 1", "18375", "Prerow"],
        ["Katja Lindner", "Neue Straße 44", "38100", "Braunschweig"],
        ["Rolf Tiedemann", "Achterdiek 19", "28359", "Bremen"],
        ["Emilia Stark", "Jahnstraße 13", "80469", "München"],
        ["Jonas Hellwig", "Lange Reihe 90", "20099", "Hamburg"],
        ["Petra Zander", "Paketbox 142", "44135", "Dortmund"],
        ["Leonie Beck", "Ringstraße 56", "89073", "Ulm"],
        ["Arne Clausen", "Westerstraße 28", "25938", "Wyk auf Föhr"],
        ["Monika Seidel", "Augustusplatz 9", "01067", "Dresden"],
        ["Fabian Roth", "Mainzer Landstraße 178", "60327", "Frankfurt am Main"],
        ["Wiebke Lüders", "Strandallee 62", "23669", "Timmendorfer Strand"],
        ["Oskar Baumann", "Königstraße 33", "70173", "Stuttgart"],
        ["Judith Kessler", "Parkstraße 70", "65191", "Wiesbaden"],
        ["Malte Friis", "Süderende 15", "25992", "List auf Sylt"],
        ["Renate Voss", "Klosterhof 2", "19055", "Schwerin"],
        ["Daniel Hoppe", "Turmstraße 48", "10551", "Berlin"],
        ["Christa Mertens", "Eichenweg 26", "41061", "Mönchengladbach"],
        ["Lasse Thomsen", "Große Straße 39", "24937", "Flensburg"],
        ["Vera Pohl", "Lessingstraße 5", "06114", "Halle"],
        ["Simon Ritter", "Donaustraße 81", "93059", "Regensburg"],
        ["Hanna Krüger", "Eppendorfer Weg 203", "20253", "Hamburg"],
        ["Gerd Bachmann", "Am Anger 10", "07743", "Jena"],
        ["Nele Hinrichs", "Kanalstraße 17", "26721", "Emden"],
        ["Philipp Sauer", "Luisenplatz 4", "64283", "Darmstadt"],
        ["Edda Reimers", "Steindamm 29", "25746", "Heide"],
    ];
    const products = [
        { sku: "KZ-LAV-220", title: "Scented candle lavender 220 g", grams: 410, cents: 1890 },
        { sku: "SF-HAF-100", title: "Oat soap 100 g", grams: 115, cents: 690 },
        { sku: "SET-NORD", title: "Gift set Nordsee", grams: 1050, cents: 4450 },
        { sku: "KZ-TEE-12", title: "Beeswax tealights, 12 pieces", grams: 260, cents: 1290 },
        { sku: "RS-ZED-50", title: "Room spray cedar 50 ml", grams: 170, cents: 1590 },
        { sku: "KZ-ST-L", title: "Pillar candle large", grams: 790, cents: 2490 },
        { sku: "SF-MEE-100", title: "Sea salt soap 100 g", grams: 115, cents: 690 },
        { sku: "KZ-FIG-220", title: "Scented candle fig 220 g", grams: 410, cents: 1890 },
    ];
    const pad = n => (n < 10 ? "0" : "") + n;
    const mail = name => name.toLowerCase().replace(" ", ".").replace("ü", "ue").replace("ö", "oe").replace("ä", "ae") + "@example.de";

    const pending = [2, 5, 17, 30];
    const refunded = [23, 36];
    const cancelled = [6, 23];
    const notes = { 2: "Pays by bank transfer", 11: "Please pack without plastic", 17: "Pays by bank transfer", 30: "Pays by bank transfer", 36: "Cancelled by mail, money sent back on 25 Nov, unpack" };
    const orders = [];
    for (let i = 0; i < people.length; i++) {
        const [name, street, postcode, city] = people[i];
        const items = [];
        let grams = 180;
        let cents = 0;
        for (let k = 0; k <= i % 3; k++) {
            const product = products[(i * 5 + k * 3) % products.length];
            const quantity = 1 + (i * 7 + k) % 3;
            items.push({ sku: product.sku, title: product.title, quantity });
            grams += product.grams * quantity;
            cents += product.cents * quantity;
        }
        const fulfilment = cancelled.indexOf(i) >= 0 ? "cancelled" : i < 9 ? "open" : i < 42 ? "packed" : "shipped";
        orders.push({
            id: "LW-" + (2371 - i),
            placedAt: "2026-11-" + pad(27 - Math.floor((i + 2) / 3)) + "T" + pad(20 - ((i + 2) % 3) * 5) + ":" + pad((i * 17) % 60) + ":00Z",
            email: mail(name),
            payment: refunded.indexOf(i) >= 0 ? "refunded" : pending.indexOf(i) >= 0 ? "pending" : "paid",
            fulfilment,
            items,
            totalCents: cents + (cents < 5000 ? 490 : 0),
            parcelWeightGrams: fulfilment === "packed" || fulfilment === "shipped" ? grams : null,
            shippingAddress: { name, extra: null, street, postcode, city, country: "DE" },
            trackingNumber: fulfilment === "shipped" ? "PN7300" + (41155 + i * 13) + "DE" : null,
            note: notes[i] || null,
        });
    }

    // How often the carrier is still busy for these orders.
    const busy = { "LW-2360": 1, "LW-2352": 2, "LW-2345": 1, "LW-2339": 1, "LW-2332": 1 };
    const limits = { S: 2000, M: 5000, L: 10000 };
    const prices = { S: 449, M: 619, L: 949 };
    let labels = 0;

    const copy = o => ({ ...o, items: o.items.map(i => ({ ...i })), shippingAddress: { ...o.shippingAddress } });
    const find = id => {
        const order = orders.find(o => o.id === id);
        if (!order) throw new Error("404 Order not found: " + id);
        return order;
    };

    return {
        listOrders({ payment, fulfilment, page = 1 }) {
            const found = orders.filter(o => (!payment || o.payment === payment) && (!fulfilment || o.fulfilment === fulfilment));
            return { orders: found.slice((page - 1) * 20, page * 20).map(copy), total: found.length, nextPage: page * 20 < found.length ? page + 1 : null };
        },
        createLabel({ orderId, size, weightGrams, address }) {
            find(orderId);
            if (!limits[size]) throw new Error("400 Unknown size: " + size);
            if (!(weightGrams > 0) || weightGrams > limits[size]) throw new Error("400 Size " + size + " allows up to " + limits[size] + " g, parcel has " + weightGrams + " g");
            if (busy[orderId] > 0) {
                busy[orderId]--;
                throw new Error("503 Carrier is busy, please try again");
            }
            if (!/^[0-9]{5}$/.test(address.postcode)) throw new Error("422 Address refused: postcode must have 5 digits");
            if (/^Paketbox/.test(address.street) && !address.extra) throw new Error("422 Address refused: customer number for the parcel box is missing");
            if (!/[0-9]/.test(address.street)) throw new Error("422 Address refused: house number is missing");
            labels++;
            const labelId = "lbl_" + (88200 + labels);
            return { labelId, orderId, size, trackingNumber: "PN7300" + (52000 + labels * 7) + "DE", priceCents: prices[size], pdfUrl: "https://paketnord.example/labels/" + labelId + ".pdf" };
        },
        markShipped({ orderId, carrier, trackingNumber }) {
            const order = find(orderId);
            if (order.fulfilment !== "packed") throw new Error("409 Order " + orderId + " is " + order.fulfilment + ", not packed");
            if (!carrier || !trackingNumber) throw new Error("400 Carrier and tracking number are required");
            order.fulfilment = "shipped";
            order.trackingNumber = trackingNumber;
            return copy(order);
        },
    };
}
