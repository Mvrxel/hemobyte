(now) => {
    const line = (lineNo, shipmentId, description, freight, fuelSurcharge, tailLift, lineTotal) =>
        ({ lineNo, shipmentId, description, freight, fuelSurcharge, tailLift, lineTotal });

    const invoices = [
        {
            invoiceNumber: "HS-2026-0388",
            carrierId: "CAR-117",
            carrierName: "Halden Spedition GmbH",
            invoiceDate: "2026-03-04",
            serviceMonth: "2026-02",
            currency: "EUR",
            lines: [
                line(1, "SHP-60412", "4 pal. Paderborn, zone 1", 147.20, 12.36, 0, 159.56),
                line(2, "SHP-60415", "2 pal. Kassel, zone 2, tail lift", 99.80, 8.38, 28.50, 136.68),
                line(3, "SHP-60421", "5 pal. Erfurt, zone 3", 253.50, 21.29, 0, 274.79),
                line(4, "SHP-60427", "9 pal. Bielefeld, zone 1", 331.20, 27.82, 0, 359.02),
                line(5, "SHP-60433", "1 pal. Ingolstadt, zone 4, tail lift", 74.00, 6.22, 28.50, 108.72),
                line(6, "SHP-60438", "16 pal. Göttingen, zone 2", 502.40, 42.20, 0, 544.60),
                line(7, "SHP-60440", "3 pal. Gütersloh, zone 1, tail lift", 110.40, 9.27, 28.50, 148.17),
                line(8, "SHP-60446", "8 pal. Magdeburg, zone 3", 344.80, 28.96, 0, 373.76),
                line(9, "SHP-60452", "6 pal. Hildesheim, zone 3", 304.20, 25.55, 0, 329.75),
                line(10, "SHP-60459", "1 pal. Detmold, zone 1, tail lift", 48.00, 4.03, 28.50, 80.53),
                line(11, "SHP-60463", "7 pal. Augsburg, zone 4", 366.10, 30.75, 0, 396.85),
                line(12, "SHP-60421", "5 pal. Erfurt, zone 3", 253.50, 21.29, 0, 274.79),
                line(13, "SHP-60470", "2 pal. Jena, zone 3, tail lift", 116.80, 9.81, 28.50, 155.11),
                line(14, "SHP-60478", "11 pal. Marburg, zone 2", 401.50, 33.73, 0, 435.23),
            ],
            netTotal: 3777.56,
            vatPercent: 19,
            grossTotal: 4495.30,
            dueDate: "2026-04-03",
            status: "received",
        },
        {
            invoiceNumber: "HS-2026-0201",
            carrierId: "CAR-117",
            carrierName: "Halden Spedition GmbH",
            invoiceDate: "2026-02-04",
            serviceMonth: "2026-01",
            currency: "EUR",
            lines: [
                line(1, "SHP-60388", "3 pal. Paderborn, zone 1", 110.40, 8.72, 0, 119.12),
                line(2, "SHP-60397", "4 pal. Weimar, zone 3", 202.80, 16.02, 0, 218.82),
            ],
            netTotal: 337.94,
            vatPercent: 19,
            grossTotal: 402.15,
            dueDate: "2026-03-06",
            status: "paid",
        },
    ];

    const shipment = (id, customerName, destinationPostcode, destinationCity, zone, pallets, weightKg, tailLiftOrdered, shippedOn, deliveredOn) =>
        ({ id, customerName, destinationPostcode, destinationCity, zone, pallets, weightKg, tailLiftOrdered, shippedOn, deliveredOn });

    const shipments = [
        shipment("SHP-60388", "Bauzentrum Lippe", "33098", "Paderborn", 1, 3, 1940, false, "2026-01-20", "2026-01-21"),
        shipment("SHP-60397", "Fliesen Reuter", "99423", "Weimar", 3, 4, 3120, false, "2026-01-27", "2026-01-29"),
        shipment("SHP-60412", "Bauzentrum Lippe", "33098", "Paderborn", 1, 4, 2860, false, "2026-02-02", "2026-02-03"),
        shipment("SHP-60415", "Malerbetrieb Osthoff", "34117", "Kassel", 2, 2, 780, true, "2026-02-03", "2026-02-04"),
        shipment("SHP-60421", "Thüringer Baustoffhandel", "99086", "Erfurt", 3, 5, 4150, false, "2026-02-04", "2026-02-06"),
        shipment("SHP-60427", "Hartmann & Söhne Hochbau", "33602", "Bielefeld", 1, 9, 7420, false, "2026-02-05", "2026-02-06"),
        shipment("SHP-60433", "Trockenbau Wittmann", "85049", "Ingolstadt", 4, 1, 310, true, "2026-02-09", "2026-02-11"),
        shipment("SHP-60438", "Leine Bau AG", "37073", "Göttingen", 2, 16, 14900, false, "2026-02-10", "2026-02-11"),
        shipment("SHP-60440", "Dachdeckerei Brinkmann", "33330", "Gütersloh", 1, 3, 2210, false, "2026-02-11", "2026-02-12"),
        shipment("SHP-60446", "Elbe Baumarkt", "39104", "Magdeburg", 3, 8, 6380, false, "2026-02-12", "2026-02-16"),
        shipment("SHP-60452", "Stadtwerke Hildesheim", "31134", "Hildesheim", 2, 6, 4900, false, "2026-02-16", "2026-02-17"),
        shipment("SHP-60459", "Tischlerei Kuhlmann", "32756", "Detmold", 1, 1, 265, true, "2026-02-17", "2026-02-18"),
        shipment("SHP-60463", "Schwaben Bauelemente", "86150", "Augsburg", 4, 7, 5830, false, "2026-02-18", "2026-02-20"),
        shipment("SHP-60470", "Universität Jena, Bauamt", "07743", "Jena", 3, 2, 940, true, "2026-02-23", "2026-02-25"),
        shipment("SHP-60478", "Lahn Ziegelwerk Handel", "35037", "Marburg", 2, 11, 9640, false, "2026-02-26", null),
    ];

    const zone = (number, minimumFreight, prices) => ({
        zone: number,
        minimumFreight,
        bands: [
            { fromPallets: 1, toPallets: 2, pricePerPallet: prices[0] },
            { fromPallets: 3, toPallets: 6, pricePerPallet: prices[1] },
            { fromPallets: 7, toPallets: 15, pricePerPallet: prices[2] },
            { fromPallets: 16, toPallets: null, pricePerPallet: prices[3] },
        ],
    });

    const rateCards = [
        {
            id: "RC-117-25",
            carrierId: "CAR-117",
            validFrom: "2025-01-01",
            validTo: "2025-12-31",
            currency: "EUR",
            zones: [
                zone(1, 46.00, [40.90, 35.40, 30.00, 25.90]),
                zone(2, 53.00, [48.00, 41.50, 35.10, 30.20]),
                zone(3, 60.00, [56.20, 48.80, 41.40, 35.80]),
                zone(4, 71.00, [67.10, 58.60, 50.30, 43.90]),
            ],
            tailLiftFee: 27.00,
        },
        {
            id: "RC-117-26",
            carrierId: "CAR-117",
            validFrom: "2026-01-01",
            validTo: "2026-12-31",
            currency: "EUR",
            zones: [
                zone(1, 48.00, [42.50, 36.80, 31.20, 26.90]),
                zone(2, 55.00, [49.90, 43.20, 36.50, 31.40]),
                zone(3, 62.00, [58.40, 50.70, 43.10, 37.25]),
                zone(4, 74.00, [69.80, 60.90, 52.30, 45.60]),
            ],
            tailLiftFee: 28.50,
        },
    ];

    const surcharges = [
        { carrierId: "CAR-117", month: "2025-12", percent: 7.6 },
        { carrierId: "CAR-117", month: "2026-01", percent: 7.9 },
        { carrierId: "CAR-117", month: "2026-02", percent: 8.4 },
        { carrierId: "CAR-117", month: "2026-03", percent: 8.8 },
    ];

    return {
        getFreightInvoice({ invoiceNumber }) {
            const invoice = invoices.find(i => i.invoiceNumber === invoiceNumber);
            if (!invoice) throw new Error("No invoice with number " + invoiceNumber);
            return invoice;
        },
        getShipment({ shipmentId }) {
            const found = shipments.find(s => s.id === shipmentId);
            if (!found) throw new Error("No shipment with id " + shipmentId);
            return found;
        },
        getRateCard({ carrierId, validOn }) {
            const card = rateCards.find(c => c.carrierId === carrierId && c.validFrom <= validOn && validOn <= c.validTo);
            if (!card) throw new Error("No rate card for " + carrierId + " on " + validOn);
            return card;
        },
        getFuelSurcharge({ carrierId, month }) {
            const surcharge = surcharges.find(s => s.carrierId === carrierId && s.month === month);
            if (!surcharge) throw new Error("No fuel surcharge on file for " + carrierId + " in " + month);
            return surcharge;
        },
    };
}
