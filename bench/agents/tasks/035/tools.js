(now) => {
    const blanket = "Wool blanket Fjell, 130 x 200 cm";
    const socks = "Ragg wool socks";
    const cushion = "Cushion cover Tind, 50 x 50 cm";
    const throwSmall = "Baby blanket Lam, 75 x 100 cm";
    const mittens = "Mittens Selbu";
    const seat = "Felted seat pad";
    // number, placed, status, name, email, phone, street, postal code, city, items, total, tracking
    const rows = [
        ["20436", "2025-12-07T18:22:00Z", "processing", "Sindre Moen", "sindre.moen@example.no", "+47 400 00 136", "Storgata 14", "2609", "Lillehammer", [[mittens, "Size 9", 1]], 548, null],
        ["20435", "2025-12-07T09:51:00Z", "processing", "Marie Tangen", "marie.tangen@example.no", null, "Nygårdsgaten 31", "5015", "Bergen", [[blanket, "Moss green", 1]], 1548, null],
        ["20434", "2025-12-06T20:14:00Z", "processing", "Knut Arne Bø", "kabo@example.no", "+47 400 00 134", "Fjordveien 8", "6856", "Sogndal", [[seat, "Charcoal", 4]], 995, null],
        ["20433", "2025-12-05T13:37:00Z", "sent", "Ingrid Vik", "ingrid.vik@example.no", null, "Kirkegata 5", "7014", "Trondheim", [[throwSmall, "Cream", 1]], 798, "NO7300020433"],
        ["20432", "2025-12-04T16:09:00Z", "sent", "Martin Rød", "martin.rod@example.no", "+47 400 00 132", "Strandgaten 77", "5004", "Bergen", [[blanket, "Moss green", 1], [socks, "40-43", 1]], 1737, "NO7300020432"],
        ["20431", "2025-12-03T11:30:00Z", "sent", "Åse Nordli", "aase.nordli@example.no", "+47 400 00 131", "Skoleveien 2", "9008", "Tromsø", [[mittens, "Size 7", 2]], 995, "NO7300020431"],
        ["20430", "2025-12-02T19:45:00Z", "sent", "Hilde Strand", "hilde.strand@example.no", null, "Elvegata 19", "4614", "Kristiansand", [[cushion, "Rust red", 2]], 897, "NO7300020430"],
        ["20428", "2025-12-01T08:12:00Z", "completed", "Marit Bakken", "marit.bakken@example.no", "+47 400 00 128", "Jernbanegata 3", "2317", "Hamar", [[blanket, "Natural grey", 1]], 1548, "NO7300020428"],
        ["20427", "2025-11-30T21:03:00Z", "completed", "Ola Hegge", "ola.hegge@example.no", null, "Bakkeveien 40", "3015", "Drammen", [[socks, "44-46", 3]], 616, "NO7300020427"],
        ["20425", "2025-11-29T15:28:00Z", "cancelled", "Tone Myhre", "tone.myhre@example.no", "+47 400 00 125", "Parkveien 11", "0350", "Oslo", [[blanket, "Moss green", 1]], 1548, null],
        ["20423", "2025-11-28T17:56:00Z", "completed", "Marit Eide", "marit.eide@example.no", "+47 400 00 123", "Sandviksveien 62", "5035", "Bergen", [[blanket, "Natural grey", 1]], 1548, "NO7300020423"],
        ["20421", "2025-11-28T10:19:00Z", "completed", "Geir Fossum", "geir.fossum@example.no", null, "Industrigata 9", "2212", "Kongsvinger", [[seat, "Moss green", 6]], 1443, "NO7300020421"],
        ["20420", "2025-11-27T19:34:00Z", "completed", "Marit Solheim", "marit.solheim@example.no", "+47 400 00 120", "Kong Oscars gate 25", "5017", "Bergen", [[socks, "36-39", 2], [mittens, "Size 7", 1]], 916, "NO7300020420"],
        ["20417", "2025-11-26T20:47:00Z", "sent", "Margit Aasen", "margit.aasen@example.no", null, "Damsgårdsveien 118", "5160", "Bergen", [[blanket, "Moss green", 1], [cushion, "Moss green", 2]], 2346, "NO7300020417"],
        ["20415", "2025-11-26T09:05:00Z", "completed", "Silje Holm", "silje.holm@example.no", null, "Havnegata 6", "8006", "Bodø", [[throwSmall, "Dusty blue", 1]], 798, "NO7300020415"],
        ["20414", "2025-11-25T18:41:00Z", "completed", "Marit Haugen", "marit.haugen@example.no", "+47 400 00 114", "Toftes gate 52", "0556", "Oslo", [[blanket, "Moss green", 1]], 1548, "NO7300020414"],
        ["20412", "2025-11-24T12:16:00Z", "completed", "Per Olav Lie", "pol@example.no", "+47 400 00 112", "Vågsgata 21", "4306", "Sandnes", [[blanket, "Midnight blue", 2]], 2997, "NO7300020412"],
        ["20409", "2025-11-22T14:50:00Z", "completed", "Margrethe Dahl", "margrethe.dahl@example.no", null, "Fjellveien 90", "5019", "Bergen", [[blanket, "Midnight blue", 1]], 1548, "NO7300020409"],
        ["20406", "2025-11-20T16:33:00Z", "completed", "Eirik Lund", "eirik.lund@example.no", null, "Øvregata 4", "3916", "Porsgrunn", [[mittens, "Size 10", 1]], 548, "NO7300020406"],
        ["20401", "2025-11-17T19:20:00Z", "completed", "Berit Sørli", "berit.sorli@example.no", "+47 400 00 101", "Nedre Torggate 8", "3611", "Kongsberg", [[cushion, "Natural grey", 4]], 1645, "NO7300020401"],
        ["20396", "2025-11-13T08:44:00Z", "completed", "Jon Aune", "jon.aune@example.no", null, "Prinsens gate 33", "7011", "Trondheim", [[socks, "44-46", 1]], 268, "NO7300020396"],
        ["20388", "2025-11-08T11:02:00Z", "completed", "Kari Nes", "kari.nes@example.no", "+47 400 00 088", "Markveien 17", "6413", "Molde", [[blanket, "Moss green", 1]], 1548, "NO7300020388"],
        ["20371", "2025-10-29T20:26:00Z", "completed", "Margit Lunde", "margit.lunde@example.no", "+47 400 00 071", "Haukelandsbakken 7", "5009", "Bergen", [[mittens, "Size 8", 1]], 548, "NO7300020371"],
        ["20359", "2025-10-19T13:58:00Z", "completed", "Sindre Moen", "sindre.moen@example.no", "+47 400 00 136", "Storgata 14", "2609", "Lillehammer", [[blanket, "Natural grey", 1]], 1548, "NO7300020359"],
    ];
    const orders = rows.map(([orderNumber, placedAt, status, name, email, phone, street, postalCode, city, items, total, trackingNumber]) => ({
        orderNumber,
        placedAt,
        status,
        customer: { name, email, phone },
        shippingAddress: { street, postalCode, city, country: "NO" },
        items: items.map(([title, variant, quantity]) => ({ title, variant, quantity })),
        total,
        trackingNumber,
    }));
    const waiting = {
        trackingNumber: "NO7300020417",
        status: "ready_for_pickup",
        pickupPoint: { name: "Extra Laksevåg", address: "Kringsjåveien 2, 5163 Laksevåg", heldUntil: "2025-12-15" },
        events: [
            { time: "2025-12-01T13:42:00Z", place: "Extra Laksevåg", text: "The parcel is ready for pickup. The recipient has been notified by e-mail." },
            { time: "2025-12-01T06:15:00Z", place: "Bergen terminal", text: "The parcel is loaded for transport to the pickup point." },
            { time: "2025-11-29T03:20:00Z", place: "Bergen terminal", text: "The parcel has arrived at the terminal." },
            { time: "2025-11-27T15:05:00Z", place: "Lillehammer", text: "The parcel has been handed in." },
        ],
    };
    return {
        searchOrders({ query, placedFrom, placedTo, page = 1 } = {}) {
            const q = (query || "").toLowerCase();
            const found = orders.filter(o => {
                const day = o.placedAt.slice(0, 10);
                return (!placedFrom || day >= placedFrom) && (!placedTo || day <= placedTo) &&
                    [o.customer.name, o.customer.email, o.orderNumber].some(t => t.toLowerCase().indexOf(q) >= 0);
            });
            return { orders: found.slice((page - 1) * 20, page * 20), total: found.length, nextPage: page * 20 < found.length ? page + 1 : null };
        },
        trackParcel({ trackingNumber }) {
            if (trackingNumber === waiting.trackingNumber) return waiting;
            const order = orders.find(o => o.trackingNumber === trackingNumber);
            if (!order) throw new Error("Unknown tracking number: " + trackingNumber);
            const day = order.placedAt.slice(0, 10);
            if (order.status === "completed") {
                return {
                    trackingNumber,
                    status: "delivered",
                    pickupPoint: null,
                    events: [{ time: (day < "2025-11-01" ? "2025-11-03" : day < "2025-11-23" ? "2025-11-26" : "2025-12-05") + "T14:10:00Z", place: order.shippingAddress.city, text: "The parcel has been delivered." }],
                };
            }
            return {
                trackingNumber,
                status: "in_transit",
                pickupPoint: null,
                events: [{ time: "2025-12-08T04:30:00Z", place: "Oslo terminal", text: "The parcel is being sorted." }],
            };
        },
    };
}
