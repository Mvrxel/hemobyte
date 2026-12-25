(now) => {
    // names, received, wedding day, venue, status, first visit, first source, visits, device
    const rows = [
        ["Hannah & Tom", "2026-12-10T19:42:00Z", "2027-08-14", "Oxnead Hall", "new", "2026-12-06T20:11:00Z", "instagram", 4, "phone"],
        ["Priya & Daniel", "2026-12-08T12:15:00Z", "2027-06-19", null, "new", "2026-11-02T18:27:00Z", "google", 7, "desktop"],
        ["Best SEO Team", "2026-12-07T09:03:00Z", null, null, "spam", "2026-12-07T09:02:00Z", "direct", 1, "desktop"],
        ["Ellie & Marcus", "2026-12-02T20:36:00Z", "2027-09-04", "Voewood", "answered", "2026-12-02T20:05:00Z", "instagram", 1, "phone"],
        ["Grace & Oliver", "2026-11-26T17:20:00Z", "2027-07-24", "Elms Barn", "answered", null, null, 0, null],
        ["Sian & Rhodri", "2026-11-19T08:48:00Z", null, null, "answered", "2026-11-10T19:31:00Z", "google", 3, "phone"],
        ["Beth & Laura", "2026-11-14T15:09:00Z", "2027-05-29", "Chaucer Barn", "booked", "2026-11-12T10:44:00Z", "instagram", 5, "phone"],
        ["Natalie & Kwame", "2026-11-03T19:55:00Z", "2027-08-28", "Narborough Hall", "booked", "2026-08-21T14:18:00Z", "google", 11, "desktop"],
        ["Chloe & Adam", "2026-10-27T13:33:00Z", null, null, "declined", "2026-10-20T12:02:00Z", "hitched.co.uk", 2, "phone"],
        ["Megan & Jack", "2026-10-18T18:14:00Z", "2027-06-05", "Hautbois House", "booked", "2026-10-17T20:40:00Z", "instagram", 3, "phone"],
        ["Zofia & Piotr", "2026-10-11T16:27:00Z", "2027-07-10", null, "answered", "2026-09-28T17:52:00Z", "google", 4, "phone"],
        ["Lucy & Ben", "2026-10-05T10:51:00Z", "2027-05-15", "Pentney Abbey", "answered", null, null, 0, null],
        ["CryptoGrow", "2026-10-01T07:12:00Z", null, null, "spam", null, null, 0, null],
        ["Imogen & Harry", "2026-09-22T19:08:00Z", "2027-09-18", "Oxnead Hall", "booked", "2026-09-04T20:23:00Z", "instagram", 9, "phone"],
        ["Rachel & Yusuf", "2026-09-13T14:46:00Z", "2027-04-10", null, "declined", "2026-09-07T12:37:00Z", "google", 2, "desktop"],
        ["Amy & Charlotte", "2026-09-02T11:29:00Z", "2027-06-26", "Southwood Hall", "booked", "2026-08-30T15:16:00Z", "pinterest", 3, "tablet"],
        ["Jess & Callum", "2026-08-24T20:17:00Z", null, null, "answered", "2026-08-24T19:48:00Z", "instagram", 1, "phone"],
        ["Freya & Will", "2026-08-15T09:35:00Z", "2027-07-31", "Voewood", "answered", "2026-06-29T18:59:00Z", "google", 6, "desktop"],
        ["Tara & Conor", "2026-08-06T18:41:00Z", "2027-05-01", "Elms Barn", "booked", "deleted", null, 0, null],
        ["Olivia & James", "2026-07-28T17:03:00Z", "2027-08-07", "Narborough Hall", "booked", "2026-07-23T13:25:00Z", "google", 5, "desktop"],
        ["Kirsty & Euan", "2026-07-19T12:58:00Z", "2026-12-19", null, "booked", "2026-07-14T19:07:00Z", "instagram", 4, "phone"],
        ["Google Listing Dept", "2026-07-16T08:20:00Z", null, null, "spam", "2026-07-16T08:19:00Z", "google", 1, "desktop"],
        ["Alice & Sam", "2026-07-05T16:32:00Z", "2027-06-12", "Hautbois House", "answered", "2026-06-13T10:14:00Z", "google", 4, "tablet"],
        ["Morgan & Alex", "2026-06-25T19:26:00Z", null, null, "declined", "2026-06-25T18:50:00Z", "direct", 1, "phone"],
        ["Poppy & George", "2026-06-14T13:44:00Z", "2027-07-03", "Chaucer Barn", "booked", null, null, 0, null],
        ["Leila & Matt", "2026-06-02T18:09:00Z", "2027-05-22", "Pentney Abbey", "answered", "2026-05-22T20:35:00Z", "instagram", 6, "phone"],
        ["Heather & Craig", "2026-05-21T10:22:00Z", "2026-10-17", null, "booked", "2026-05-20T17:41:00Z", "google", 2, "phone"],
        ["Isabel & Nuno", "2026-05-09T15:57:00Z", "2027-09-11", "Southwood Hall", "booked", "2026-02-03T12:30:00Z", "instagram", 14, "phone"],
        ["Emma & Rob", "2026-04-27T19:13:00Z", "2026-09-26", "Oxnead Hall", "booked", "2026-04-11T11:06:00Z", "google", 5, "desktop"],
        ["Daisy & Finn", "2026-04-16T17:38:00Z", null, null, "answered", "2026-04-09T18:20:00Z", "wowcher-weddings.co.uk", 2, "phone"],
        ["Rosie & Ed", "2026-03-30T11:47:00Z", "2026-08-29", "Voewood", "booked", "2026-03-29T16:12:00Z", "direct", 2, "desktop"],
        ["Cheap Backlinks", "2026-03-22T08:55:00Z", null, null, "spam", "2026-03-22T08:54:00Z", "direct", 1, "desktop"],
        ["Victoria & Paul", "2026-03-12T14:05:00Z", "2026-07-18", "Narborough Hall", "booked", "2026-03-10T19:22:00Z", "instagram", 3, "phone"],
        ["Aisha & Bilal", "2026-02-26T18:52:00Z", "2026-09-05", null, "declined", "2026-01-31T13:49:00Z", "google", 4, "phone"],
        ["Molly & Theo", "2026-02-15T16:18:00Z", "2026-08-01", "Elms Barn", "booked", "2026-02-15T15:21:00Z", "google", 1, "phone"],
        ["Sarah & Nick", "2026-01-29T12:40:00Z", "2026-06-27", "Hautbois House", "booked", null, null, 0, null],
        ["Eve & Joshua", "2026-01-18T19:34:00Z", "2026-07-25", "Chaucer Barn", "answered", "2025-12-27T14:28:00Z", "instagram", 8, "phone"],
        ["Katie & Liam", "2026-01-04T15:23:00Z", "2026-05-30", "Pentney Abbey", "booked", "2025-10-19T17:55:00Z", "google", 9, "desktop"],
        ["Anna & Felix", "2025-12-29T17:46:00Z", "2026-08-15", "Southwood Hall", "booked", "2025-12-29T16:58:00Z", "instagram", 1, "phone"],
        ["Georgia & Luke", "2025-12-12T13:11:00Z", "2026-06-06", null, "declined", "2025-12-01T18:36:00Z", "google", 3, "phone"],
        ["Ruth & Simon", "2025-11-23T18:29:00Z", "2026-09-12", "Oxnead Hall", "booked", "2025-11-19T20:02:00Z", "instagram", 5, "phone"],
        ["Bryony & Max", "2025-11-08T10:37:00Z", "2026-05-09", "Voewood", "booked", "2025-08-30T12:43:00Z", "google", 12, "desktop"],
    ];
    const visitors = {};
    const enquiries = rows.map((r, i) => {
        const visitorId = r[5] ? "v_" + (90417 - i * 263) : null;
        if (visitorId) {
            visitors[visitorId] = r[5] === "deleted" ? null : {
                visitorId,
                firstVisitAt: r[5],
                firstSource: r[6],
                visits: r[7],
                pagesSeen: r[7] * 3 + (i % 4),
                device: r[8],
            };
        }
        const mail = r[0].toLowerCase().replace(/ & /g, ".").replace(/ /g, "-");
        return {
            id: "enq_" + (1388 - i * 3),
            names: r[0],
            email: mail + (r[4] === "spam" ? "@example.net" : "@example.com"),
            receivedAt: r[1],
            weddingDate: r[2],
            venue: r[3],
            status: r[4],
            visitorId,
        };
    });
    return {
        listEnquiries({ from, to, page = 1 }) {
            const found = enquiries.filter(e => {
                const day = e.receivedAt.slice(0, 10);
                return (!from || day >= from) && (!to || day <= to);
            });
            return {
                enquiries: found.slice((page - 1) * 20, page * 20),
                nextPage: page * 20 < found.length ? page + 1 : null,
                total: found.length,
            };
        },
        getVisitor({ visitorId }) {
            if (visitors[visitorId] === undefined) throw new Error("Unknown visitor: " + visitorId);
            return { visitor: visitors[visitorId] };
        },
    };
}
