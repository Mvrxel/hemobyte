(now) => {
    const products = {
        "MER-DK-014": ["Merino DK, Sea Glass, 100 g", 14.5],
        "MER-DK-022": ["Merino DK, Rust, 100 g", 14.5],
        "ALP-LC-003": ["Alpaca Lace, Natural, 50 g", 11.9],
        "SOC-4P-031": ["Sock Yarn 4-ply, Juniper, 100 g", 16],
        "SOC-4P-008": ["Sock Yarn 4-ply, Midnight, 100 g", 16],
        "NDL-CB-040": ["Circular needle, birch, 4.0 mm, 80 cm", 9.75],
        "NDL-DP-025": ["Double-pointed needles, 2.5 mm, set of 5", 8.25],
        "PAT-SHW-01": ["Pattern: Dune Shawl (printed)", 7],
        "KIT-HAT-02": ["Hat kit: Northern Lights", 32],
        "BAG-PRJ-01": ["Project bag, linen", 18.5],
    };

    // number, placed, name, email, payment, fulfillment, cancelled, lines [sku, ordered, sent], note
    const orderRows = [
        ["#3166", "2026-11-11T20:48:00Z", "Rosa Lindeman", "rosa.lindeman@kpnpost.example", "paid", "unfulfilled", null, [["SOC-4P-008", 2, 0]], null],
        ["#3165", "2026-11-11T17:02:00Z", "Bettina Krause", "b.krause@posteo.example", "paid", "unfulfilled", null, [["MER-DK-014", 6, 0], ["PAT-SHW-01", 1, 0]], null],
        ["#3164", "2026-11-11T09:37:00Z", "Tjitske Wiersma", "tjitske@wiersma.example", "pending", "unfulfilled", null, [["ALP-LC-003", 3, 0]], "Will pay by bank transfer"],
        ["#3163", "2026-11-10T19:15:00Z", "Noor el Amrani", "noor.elamrani@gmail.example", "paid", "unfulfilled", null, [["KIT-HAT-02", 1, 0], ["BAG-PRJ-01", 1, 0]], "It is a present for my sister"],
        ["#3162", "2026-11-10T12:20:00Z", "Lotte Vermeulen", "lotte.vermeulen@telenet.example", "paid", "fulfilled", null, [["NDL-CB-040", 1, 1]], null],
        ["#3161", "2026-11-09T21:03:00Z", "Ingrid Solheim", "ingrid@solheim.example", "paid", "unfulfilled", null, [["ALP-LC-003", 2, 0], ["PAT-SHW-01", 1, 0]], null],
        ["#3160", "2026-11-09T14:44:00Z", "Hugo Maes", "hugo.maes@telenet.example", "paid", "fulfilled", null, [["SOC-4P-031", 1, 1], ["NDL-DP-025", 1, 1]], null],
        ["#3159", "2026-11-09T08:11:00Z", "Willemijn Bakker", "willemijnbakker@ziggopost.example", "paid", "fulfilled", null, [["MER-DK-022", 5, 5]], null],
        ["#3158", "2026-11-08T16:29:00Z", "Anja Brandt", "anja.brandt@posteo.example", "paid", "unfulfilled", null, [["MER-DK-022", 4, 0], ["BAG-PRJ-01", 1, 0]], null],
        ["#3157", "2026-11-08T10:05:00Z", "Saskia Groen", "saskia.groen@kpnpost.example", "paid", "fulfilled", null, [["KIT-HAT-02", 2, 2]], null],
        ["#3156", "2026-11-07T18:50:00Z", "Joris Peeters", "joris.peeters@skynet.example", "refunded", "unfulfilled", "2026-11-10T08:40:00Z", [["SOC-4P-008", 3, 0]], null],
        ["#3155", "2026-11-07T11:32:00Z", "Ingrid Solheim", "ingrid@solheim.example", "paid", "unfulfilled", null, [["KIT-HAT-02", 1, 0]], null],
        ["#3154", "2026-11-06T20:19:00Z", "Pieter Smit", "p.smit@xs4post.example", "paid", "unfulfilled", null, [["MER-DK-014", 2, 0]], null],
        ["#3153", "2026-11-06T09:57:00Z", "Katrin Vogel", "katrin.vogel@studiovogel.example", "paid", "fulfilled", null, [["BAG-PRJ-01", 6, 6]], "Invoice to Studio Vogel please"],
        ["#3152", "2026-11-04T13:41:00Z", "Femke de Boer", "femke.deboer@ziggopost.example", "paid", "unfulfilled", null, [["MER-DK-014", 3, 0], ["NDL-CB-040", 1, 0]], null],
        ["#3151", "2026-11-04T08:25:00Z", "Lotte Vermeulen", "lotte.vermeulen@telenet.example", "paid", "fulfilled", null, [["KIT-HAT-02", 1, 1]], null],
        ["#3150", "2026-11-03T19:08:00Z", "Eefje Dijkstra", "eefje.dijkstra@gmail.example", "paid", "partial", null, [["ALP-LC-003", 4, 2]], null],
        ["#3149", "2026-11-03T07:46:00Z", "Femke de Boer", "femke.deboer@ziggopost.example", "paid", "fulfilled", null, [["PAT-SHW-01", 1, 1]], null],
        ["#3148", "2026-11-02T15:30:00Z", "Ruth Aalbers", "ruth.aalbers@gmail.example", "paid", "fulfilled", null, [["SOC-4P-031", 2, 2]], null],
        ["#3147", "2026-11-01T10:12:00Z", "Marc Dubois", "marc.dubois@orangepost.example", "paid", "partial", null, [["MER-DK-022", 3, 3], ["SOC-4P-031", 4, 2], ["NDL-DP-025", 1, 0]], null],
        ["#3146", "2026-10-31T17:55:00Z", "Wiebke Lorenz", "wiebke.lorenz@posteo.example", "paid", "fulfilled", null, [["MER-DK-014", 8, 8]], null],
        ["#3145", "2026-10-30T12:03:00Z", "Willemijn Bakker", "willemijnbakker@ziggopost.example", "paid", "fulfilled", null, [["ALP-LC-003", 1, 1]], null],
        ["#3144", "2026-10-29T18:21:00Z", "Pieter Smit", "p.smit@xs4post.example", "paid", "fulfilled", null, [["NDL-CB-040", 1, 1]], null],
        ["#3143", "2026-10-28T09:14:00Z", "Gerda Mulder", "gerda.mulder@kpnpost.example", "refunded", "unfulfilled", "2026-10-28T10:02:00Z", [["KIT-HAT-02", 1, 0]], "Ordered twice by mistake"],
    ];
    const orders = orderRows.map(([number, placedAt, name, email, financialStatus, fulfillmentStatus, cancelledAt, lines, note]) => {
        let total = 4.95;
        for (const [sku, quantity] of lines) total += quantity * products[sku][1];
        return {
            number, placedAt, customer: { name, email }, financialStatus, fulfillmentStatus, cancelledAt,
            lines: lines.map(([sku, quantity, fulfilledQuantity]) => ({ sku, title: products[sku][0], quantity, fulfilledQuantity, unitPrice: products[sku][1] })),
            shippingMethod: "PostNL standard", note, total: Math.round(total * 100) / 100,
        };
    });

    // id, subject, status, name, email, channel, created, updated, tags
    const ticketRows = [
        ["HD-1221", "Colour of the Rust yarn in daylight", "open", "Mieke Jansen", "mieke.jansen@gmail.example", "chat", "2026-11-12T07:20:00Z", "2026-11-12T07:20:00Z", []],
        ["HD-1220", "Can you wrap it as a gift?", "open", "Noor el Amrani", "noor.elamrani@gmail.example", "contact_form", "2026-11-11T21:10:00Z", "2026-11-11T21:10:00Z", ["gift"]],
        ["HD-1219", "Partnership with your wonderful shop", "open", "Growth Team", "hello@boostyourshop.example", "email", "2026-11-11T14:02:00Z", "2026-11-11T14:02:00Z", []],
        ["HD-1218", "Knot in the middle of a skein", "open", "Willemijn Bakker", "willemijnbakker@ziggopost.example", "email", "2026-11-11T11:48:00Z", "2026-11-11T11:48:00Z", ["quality"]],
        ["HD-1217", "Invoice with VAT number", "open", "Katrin Vogel", "katrin.vogel@studiovogel.example", "email", "2026-11-11T09:30:00Z", "2026-11-11T09:30:00Z", ["invoice"]],
        ["HD-1216", "When do I get my money back?", "open", "Joris Peeters", "joris.peeters@skynet.example", "contact_form", "2026-11-11T08:15:00Z", "2026-11-11T08:15:00Z", ["refund"]],
        ["HD-1215", "Thank you!", "solved", "Hugo Maes", "hugo.maes@telenet.example", "email", "2026-11-10T19:40:00Z", "2026-11-11T07:55:00Z", []],
        ["HD-1214", "New delivery address", "open", "Ingrid Solheim", "ingrid@solheim.example", "email", "2026-11-10T16:26:00Z", "2026-11-10T16:26:00Z", ["address"]],
        ["HD-1213", "Half of my order is missing", "open", "Marc Dubois", "Marc.Dubois@orangepost.example", "email", "2026-11-10T13:07:00Z", "2026-11-10T13:07:00Z", ["delivery"]],
        ["HD-1212", "Can I change the colour?", "solved", "Pieter Smit", "p.smit@xs4post.example", "chat", "2026-11-10T10:33:00Z", "2026-11-10T10:51:00Z", []],
        ["HD-1211", "Still nothing in the post", "open", "Femke de Boer", "femke.deboer@ziggopost.example", "contact_form", "2026-11-10T09:18:00Z", "2026-11-10T09:18:00Z", ["delivery"]],
        ["HD-1210", "Do you have 3.25 mm needles?", "open", "Sanne Hoekstra", "sanne.hoekstra@gmail.example", "chat", "2026-11-09T20:05:00Z", "2026-11-09T20:05:00Z", []],
        ["HD-1209", "Wrong blue in the hat kit", "open", "Lotte Vermeulen", "lotte.vermeulen@telenet.example", "email", "2026-11-09T17:22:00Z", "2026-11-10T08:12:00Z", ["quality"]],
        ["HD-1188", "Gerda Mulder: ordered twice", "solved", "Gerda Mulder", "gerda.mulder@kpnpost.example", "email", "2026-10-28T09:20:00Z", "2026-10-28T10:05:00Z", ["refund"]],
        ["HD-1207", "Can I still add a skein?", "open", "Anja Brandt", "Anja.Brandt@Posteo.example", "email", "2026-11-09T07:41:00Z", "2026-11-09T07:41:00Z", []],
        ["HD-1206", "Washing instructions for the alpaca", "solved", "Wiebke Lorenz", "wiebke.lorenz@posteo.example", "chat", "2026-11-08T12:14:00Z", "2026-11-08T12:30:00Z", []],
        ["HD-1205", "Workshop dates in the new year", "solved", "Ruth Aalbers", "ruth.aalbers@gmail.example", "email", "2026-11-07T15:00:00Z", "2026-11-09T08:20:00Z", ["workshop"]],
        ["HD-1204", "Where is my parcel?", "open", "Femke de Boer", "femke.deboer@ziggopost.example", "email", "2026-11-07T10:36:00Z", "2026-11-07T10:36:00Z", ["delivery"]],
    ];
    const tickets = ticketRows
        .map(([id, subject, status, name, email, channel, createdAt, updatedAt, tags]) => ({ id, subject, status, requester: { name, email }, channel, createdAt, updatedAt, tags }))
        .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));

    return {
        listTickets({ status, page = 1 }) {
            const found = tickets.filter(t => !status || t.status === status);
            return { tickets: found.slice((page - 1) * 10, page * 10), nextPage: page * 10 < found.length ? page + 1 : null };
        },
        listOrders({ fulfillmentStatus, cursor }) {
            const found = orders.filter(o => !fulfillmentStatus || o.fulfillmentStatus === fulfillmentStatus);
            let start = 0;
            if (cursor) {
                start = found.findIndex(o => "after_" + o.number.slice(1) === cursor) + 1;
                if (start === 0) throw new Error("Invalid cursor");
            }
            const part = found.slice(start, start + 10);
            return { orders: part, nextCursor: start + 10 < found.length ? "after_" + part[part.length - 1].number.slice(1) : null };
        },
    };
}
