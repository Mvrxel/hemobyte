(now) => {
    const firstNames = ["Dana", "Marisol", "Beth", "Kayla", "Joanna", "Tamika", "Renee", "Hope", "Carly", "Ines", "Paula", "Wendy", "Ruth", "Shauna", "Greg", "Lila", "Monica", "Theresa", "Audrey", "Nate", "Colleen", "Bianca", "Janet", "Yvonne"];
    const lastNames = ["Whitlock", "Ortega", "Hensley", "Pruitt", "Lam", "Gaines", "Buchanan", "Sorrell", "McKinney", "Abbott", "Trujillo", "Nance", "Fowler", "Kessler", "Dillard", "Rhodes", "Okafor", "Sizemore", "Pace", "Lindsey", "Crowder", "Vance", "Hyatt", "Burleson", "Teague"];
    const two = n => (n < 10 ? "0" + n : "" + n);
    const subscribers = [];
    for (let i = 0; i < 120; i++) {
        const first = firstNames[i % 24];
        const last = lastNames[(i * 7 + Math.floor(i / 24)) % 25];
        // The list was opened in March 2024; about four people a month since then.
        const month = 2 + Math.floor(i / 4);
        const year = 2024 + Math.floor(month / 12);
        const joinedOn = year + "-" + two((month % 12) + 1) + "-" + two(1 + (i % 4) * 7 + (i % 6));
        const habit = (i * 13 + 4) % 10;
        let lastOpenAt = "2026-" + two(9 + (i % 3)) + "-" + two(2 + ((i * 5) % 26)) + "T" + two(6 + (i % 16)) + ":" + two((i * 23) % 60) + ":00Z";
        if (habit === 0) lastOpenAt = null;
        if (habit < 4 && habit > 0 && i < 96) {
            lastOpenAt = "2026-0" + (3 + (i % 3)) + "-" + two(3 + ((i * 11) % 25)) + "T" + two(11 + (i % 10)) + ":" + two((i * 37) % 60) + ":00Z";
        }
        subscribers.push({
            id: "sub_" + (20417 + i * 13),
            email: (first + (i % 3 === 0 ? "." : "") + last).toLowerCase() + (i % 5 === 2 ? "@example.org" : "@example.com"),
            firstName: i % 9 === 7 ? null : first,
            status: i % 17 === 5 ? "unsubscribed" : i % 29 === 11 ? "bounced" : "subscribed",
            joinedOn,
            lastOpenAt,
            tags: i % 6 === 0 ? ["craft fair"] : i % 11 === 4 ? ["gift registry"] : [],
        });
    }
    const templates = [
        { id: "tpl_11", name: "Welcome to Little Fern", subject: "Welcome! Here's 10% off", updatedOn: "2025-08-04" },
        { id: "tpl_14", name: "Monthly newsletter", subject: "New at Little Fern this month", updatedOn: "2026-11-02" },
        { id: "tpl_19", name: "Still want to hear from us?", subject: "Still want to hear from us?", updatedOn: "2026-11-27" },
        { id: "tpl_20", name: "Holiday shipping dates", subject: "Order by December 14 for Christmas", updatedOn: "2026-11-24" },
        { id: "tpl_08", name: "Birthday coupon", subject: "A little something for a big day", updatedOn: "2025-02-19" },
    ];
    // Orders from people on the list (their place in it) and from others.
    const orders = [
        ["2026-11-28T16:12:00Z", 3, 46.5, "paid"],
        ["2026-11-27T14:40:00Z", "Curtis Hale", 112, "paid"],
        ["2026-11-27T13:05:00Z", 50, 38.25, "paid"],
        ["2026-11-24T19:31:00Z", 8, 64, "shipped"],
        ["2026-11-22T17:48:00Z", "Meg Donovan", 27.5, "shipped"],
        ["2026-11-19T15:20:00Z", 71, 83.75, "shipped"],
        ["2026-11-16T20:02:00Z", 112, 51, "shipped"],
        ["2026-11-13T12:37:00Z", "Priscilla Yoder", 95.4, "shipped"],
        ["2026-11-10T18:55:00Z", 27, 42, "shipped"],
        ["2026-11-06T14:16:00Z", 3, 33.6, "refunded"],
        ["2026-11-03T16:44:00Z", 90, 74.2, "shipped"],
        ["2026-10-30T21:08:00Z", "Alan Brower", 58, "shipped"],
        ["2026-10-27T13:29:00Z", 44, 29.9, "shipped"],
        ["2026-10-23T17:51:00Z", 65, 120.35, "shipped"],
        ["2026-10-20T15:33:00Z", "Curtis Hale", 36, "shipped"],
        ["2026-10-16T19:14:00Z", 22, 47.8, "shipped"],
        ["2026-10-12T12:20:00Z", 101, 66, "shipped"],
        ["2026-10-08T18:03:00Z", "Tessa Lowry", 88.1, "shipped"],
        ["2026-10-05T14:59:00Z", 36, 54.5, "shipped"],
        ["2026-10-01T16:27:00Z", 57, 31.25, "refunded"],
        ["2026-09-28T20:41:00Z", 8, 45, "shipped"],
        ["2026-09-25T13:10:00Z", "Meg Donovan", 72.6, "shipped"],
        ["2026-09-21T17:35:00Z", 78, 39, "shipped"],
        ["2026-09-18T15:02:00Z", 14, 101.2, "shipped"],
        ["2026-09-14T18:46:00Z", 95, 28.75, "shipped"],
        ["2026-09-11T12:53:00Z", "Ivan Castellano", 60, "shipped"],
        ["2026-09-09T19:22:00Z", 33, 52.4, "shipped"],
        ["2026-09-07T14:08:00Z", 65, 43.9, "shipped"],
        ["2026-09-05T16:31:00Z", "Rosa Whitaker", 25, "shipped"],
        ["2026-09-04T13:47:00Z", 71, 37.5, "shipped"],
        ["2026-09-03T18:19:00Z", 20, 68.3, "shipped"],
        ["2026-09-02T15:56:00Z", 40, 49, "shipped"],
        ["2026-08-27T17:12:00Z", 30, 55.6, "shipped"],
        ["2026-08-21T14:25:00Z", 10, 34, "shipped"],
        ["2026-08-15T19:38:00Z", "Curtis Hale", 77.7, "shipped"],
        ["2026-08-08T13:44:00Z", 60, 92.15, "shipped"],
        ["2026-07-30T16:06:00Z", 53, 41, "refunded"],
        ["2026-07-22T18:30:00Z", 2, 26.8, "shipped"],
    ].map((o, i) => {
        const known = typeof o[1] === "number" ? subscribers[o[1]] : null;
        const name = known ? firstNames[o[1] % 24] + " " + lastNames[(o[1] * 7 + Math.floor(o[1] / 24)) % 25] : o[1];
        let email = known ? known.email : o[1].toLowerCase().replace(" ", ".") + "@example.com";
        if (i % 4 === 2) email = email.charAt(0).toUpperCase() + email.slice(1);
        return { id: "LF-" + (5291 - i * 2), customerName: name, email, total: o[2], status: o[3], placedAt: o[0] };
    });
    const unreachable = {};
    [43, 82].forEach(i => {
        unreachable[subscribers[i].id] = "Mailbox does not exist";
    });
    const byId = id => subscribers.filter(s => s.id === id)[0];
    return {
        listSubscribers({ page = 1 }) {
            return {
                subscribers: subscribers.slice((page - 1) * 50, page * 50).map(s => ({ ...s, tags: s.tags.slice() })),
                nextPage: page * 50 < subscribers.length ? page + 1 : null,
                total: subscribers.length,
            };
        },
        listTemplates() {
            return { templates };
        },
        sendTemplate({ templateId, subscriberIds }) {
            if (!templates.some(t => t.id === templateId)) throw new Error("Unknown template: " + templateId);
            if (subscriberIds.length > 20) throw new Error("At most 20 subscribers per call");
            const sent = [];
            const failed = [];
            subscriberIds.forEach(id => {
                const s = byId(id);
                if (!s) failed.push({ subscriberId: id, reason: "Unknown subscriber" });
                else if (s.status !== "subscribed") failed.push({ subscriberId: id, reason: "Not subscribed" });
                else if (unreachable[id]) failed.push({ subscriberId: id, reason: unreachable[id] });
                else sent.push(id);
            });
            return { sent, failed };
        },
        addTag({ tag, subscriberIds }) {
            subscriberIds.forEach(id => {
                if (!byId(id)) throw new Error("Unknown subscriber: " + id);
            });
            subscriberIds.forEach(id => {
                const s = byId(id);
                if (s.tags.indexOf(tag) < 0) s.tags.push(tag);
            });
            return { tagged: subscriberIds.length };
        },
        listOrders({ placedFrom, placedTo, page = 1 }) {
            const found = orders.filter(o => {
                const day = o.placedAt.slice(0, 10);
                return (!placedFrom || day >= placedFrom) && (!placedTo || day <= placedTo);
            });
            return { orders: found.slice((page - 1) * 30, page * 30), nextPage: page * 30 < found.length ? page + 1 : null };
        },
    };
}
