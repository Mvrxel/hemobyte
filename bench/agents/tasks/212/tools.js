(now) => {
    const products = [["Frame bag Halde 3L", 79], ["Saddle bag Kamm 12L", 119], ["Handlebar roll Joch 9L", 95], ["Top tube bag Grat", 45], ["Fork bag pair Tobel", 88]];

    // stars, display name, order, customer, country, product, posted, title, text
    const rows = [
        [1, "Lena", "H-20350", "Lena Hartwig", "DE", 0, "2026-08-30T17:15:00Z", "Not waterproof", "Everything was wet after one hour of rain."],
        [5, "Marek D.", "H-20362", "Marek Dvorak", "CZ", 1, "2026-08-31T09:20:00Z", "Best saddle bag so far", "Does not swing at all, even when it is full."],

        [4, "Ines", "H-20366", "Ines Carvalho", "PT", 3, "2026-09-01T06:40:00Z", "Handy", "Fits a phone, keys and two bars. Could be a bit longer."],
        [5, "bikepacker_joe", "H-20368", "Joseph Tierney", "IE", 2, "2026-09-01T19:12:00Z", "Solid", "Two weeks in the Highlands and it still looks new."],
        [5, "Annika", "H-20371", "Annika Lindqvist", "SE", 0, "2026-09-02T10:05:00Z", "Lovely colour", "And it fits my small frame, which is rare."],
        [1, "Mattis K.", "H-20418", "Mattis Krueger", "DE", 1, "2026-09-03T18:22:00Z", "Broken after two rides", "The buckle snapped on the second ride. For 119 euros I expected more."],
        [3, "R. Costa", "H-20373", "Rui Costa", "PT", 4, "2026-09-04T12:31:00Z", "Good but heavy", "Well made, but heavier than the website says."],
        [2, "Elodie", "H-20377", "Elodie Garnier", "FR", 3, "2026-09-05T08:48:00Z", "Too small", "My phone does not fit. The size on the site is the outer size."],
        [5, "Wim", "H-20380", "Wim Verstraete", "BE", 1, "2026-09-05T15:03:00Z", "Perfect", "Bought a second one for my wife."],
        [4, "Kasia", "H-20383", "Katarzyna Nowak", "PL", 2, "2026-09-06T20:26:00Z", "Good roll", "The straps are a little short for wide handlebars."],
        [5, "Ole", "H-20386", "Ole Fredriksen", "NO", 0, "2026-09-07T07:59:00Z", "Tight fit, no rattle", "Holds a pump, a tube and my lunch."],
        [1, "anonymous rider", null, null, null, 2, "2026-09-08T21:37:00Z", "Never again", "Cheap material, do not buy."],
        [4, "Birgit", "H-20389", "Birgit Lang", "AT", 4, "2026-09-09T09:14:00Z", "Good for long tours", "Easy to take off in the evening."],
        [2, "Sven O.", "H-20455", "Sven Olsson", "SE", 2, "2026-09-10T20:05:00Z", "The zip", "The zip got stuck after a week and I had to cut it open on tour."],
        [5, "Jacob", "H-20392", "Jacob Mortensen", "DK", 3, "2026-09-11T13:42:00Z", "Simple and good", "Does what it should."],
        [1, "Carla M.", "H-20431", "Carla Mendes", "ES", 0, "2026-09-12T07:45:00Z", "Where is my money?", "I sent the bag back three weeks ago and I am still waiting for the refund."],
        [5, "Theo", "H-20395", "Theo Papadakis", "GR", 1, "2026-09-13T16:18:00Z", "Tough", "Rode it through a lot of gravel, no scratches."],
        [4, "M. Schaller", "H-20397", "Monika Schaller", "CH", 0, "2026-09-14T11:20:00Z", "Nice work", "One star less because it only comes in two sizes."],
        [2, "Piotr", "H-20399", "Piotr Zielinski", "PL", 4, "2026-09-15T18:51:00Z", "Mount came loose", "One of the two fork mounts came loose after 200 km."],
        [5, "Sara V.", "H-20403", "Sara Vidal", "ES", 2, "2026-09-16T08:33:00Z", "Great", "Packs small and stays dry inside."],
        [3, "Florian", "H-20406", "Florian Bauer", "DE", 1, "2026-09-17T14:47:00Z", "Okay", "Fine for day trips, sags a bit when it is not full."],
        [1, "Hannah W.", "H-20480", "Hannah Weiss", "DE", 0, "2026-09-18T12:00:00Z", "Wrong size and no answer", "I got the L frame bag instead of the S. Nobody replies."],
        [5, "Emil", "H-20409", "Emil Sandberg", "SE", 4, "2026-09-19T10:09:00Z", "Clever mounts", "On and off in seconds."],
        [2, "J. Albers", "H-20466", "Jeroen Albers", "NL", 1, "2026-09-20T19:24:00Z", "Smells of glue", "Even after a week outside it still smells."],
        [4, "Yvonne", "H-20412", "Yvonne Meyer", "CH", 3, "2026-09-21T06:55:00Z", "Good little bag", "The rain cover is a nice extra."],
        [5, "Dan", "H-20415", "Daniel Price", "GB", 0, "2026-09-22T17:36:00Z", "Worth the money", "You can see that it is made by people who ride."],
        [5, "Noemi", "H-20421", "Noemi Ricci", "IT", 2, "2026-09-23T12:58:00Z", "Bellissimo", "Light, simple, fast delivery."],
        [1, "Tomas", "H-20502", "Tomas Novak", "CZ", 1, "2026-09-24T17:30:00Z", "Ruined my tyre", "The strap rubs on the rear tyre when the bag is full."],
        [4, "Aled", "H-20424", "Aled Morgan", "GB", 4, "2026-09-25T09:41:00Z", "Good kit", "Wish there was a set with a frame bag."],
        [5, "Mirjam", "H-20427", "Mirjam de Haan", "NL", 0, "2026-09-26T15:27:00Z", "Super", "Fits exactly, thanks for the advice on the size!"],
        [2, "Grace", "H-20511", "Grace Whitfield", "GB", 2, "2026-09-27T08:12:00Z", "Seam came undone", "Nice design, but the seam at the side opened after ten days."],
        [5, "Stefan", "H-20434", "Stefan Ionescu", "RO", 3, "2026-09-28T18:04:00Z", "Top", "Arrived in three days."],
        [1, "L. Moretti", "H-20497", "Luca Moretti", "IT", 4, "2026-09-29T07:28:00Z", "Not for my fork", "The mounts do not fit a carbon fork, and it only says so in the manual."],
        [4, "Petra", "H-20438", "Petra Horvat", "SI", 1, "2026-09-30T13:16:00Z", "Good", "Easy to pack, a bit hard to clean."],

        [1, "Colm", "H-20533", "Colm Brady", "IE", 1, "2026-10-02T10:44:00Z", "Strap missing", "One strap was missing and I had to buy my own."],
        [5, "Agathe", "H-20519", "Agathe Morel", "FR", 0, "2026-10-04T16:50:00Z", "Very happy", "Good bag and good people."],
    ];
    const mail = name => name.toLowerCase().split(" ").join(".") + "@post.example";
    const reviews = rows.map(([stars, displayName, orderNumber, customer, country, product, postedAt, title, text], i) => ({
        id: "rev_" + (88120 + i * 17), stars, title, text, displayName, product: products[product][0], orderNumber, postedAt,
        publicReply: stars === 5 && i % 4 === 0 ? "Thank you, enjoy the ride!" : null,
    })).reverse();
    const orders = rows.filter(r => r[2]).map(([stars, displayName, orderNumber, name, country, product, postedAt]) => {
        const day = 1 + Math.floor((Number(orderNumber.slice(2)) - 20350) / 7);
        const august = n => "2026-08-" + (n < 10 ? "0" + n : n);
        return {
            orderNumber, placedAt: august(day) + "T11:30:00Z", shippedAt: august(day + 2) + "T15:00:00Z",
            customer: { id: "cus_" + (Number(orderNumber.slice(2)) * 3), name, email: mail(name), country },
            items: [{ product: products[product][0], quantity: 1, price: products[product][1] }], total: products[product][1] + 6.5,
        };
    });

    // customer, subject, assignee, created, first reply, solved
    const tickets = [
        ["Lena Hartwig", "Water inside the bag", "Jule", "2026-08-27T08:12:00Z", "2026-08-29T09:30:00Z", null],
        ["Mattis Krueger", "Buckle broke on the second ride", "Jule", "2026-08-27T07:10:00Z", "2026-08-31T09:10:00Z", "2026-09-07T10:00:00Z"],
        ["Sven Olsson", "When will my order ship?", "Anton", "2026-08-17T10:15:00Z", "2026-08-17T13:05:00Z", "2026-08-17T15:40:00Z"],
        ["Sven Olsson", "Zip is stuck", "Jule", "2026-09-06T16:30:00Z", "2026-09-08T10:30:00Z", null],
        ["Carla Mendes", "Refund for the frame bag I sent back", "Anton", "2026-09-07T19:00:00Z", "2026-09-14T08:00:00Z", "2026-09-15T09:20:00Z"],
        ["Piotr Zielinski", "Which size for a 56 cm frame?", "Jule", "2026-04-02T09:44:00Z", "2026-04-02T12:10:00Z", "2026-04-03T08:15:00Z"],
        ["Piotr Zielinski", "Spare fork mount", "Anton", "2026-09-16T07:20:00Z", "2026-09-16T14:35:00Z", "2026-09-18T11:00:00Z"],
        ["Hannah Weiss", "Wrong size sent", null, "2026-09-11T08:15:00Z", null, null],
        ["Jeroen Albers", "About my review", "Jule", "2026-09-21T09:05:00Z", "2026-09-21T11:50:00Z", "2026-09-22T08:30:00Z"],
        ["Tomas Novak", "Strap rubs on the tyre", "Anton", "2026-09-22T09:00:00Z", "2026-09-22T15:00:00Z", null],
        ["Grace Whitfield", "Seam is coming undone", "Jule", "2026-09-19T21:20:00Z", "2026-09-23T08:20:00Z", null],
        ["Mirjam de Haan", "Help with the size", "Jule", "2026-08-08T13:27:00Z", "2026-08-08T15:02:00Z", "2026-08-09T09:00:00Z"],
        ["Rui Costa", "Weight of the fork bags", "Anton", "2026-09-02T18:33:00Z", "2026-09-04T08:12:00Z", "2026-09-04T09:00:00Z"],
        ["Daniel Price", "Customs form", "Anton", "2026-08-19T07:48:00Z", "2026-08-19T10:22:00Z", "2026-08-20T08:00:00Z"],
        ["Colm Brady", "Strap missing", "Jule", "2026-09-29T20:10:00Z", "2026-10-01T09:45:00Z", null],
    ].map(([name, subject, assignee, createdAt, firstReplyAt, solvedAt], i) => ({
        id: "SUP-" + (3310 + i * 6), subject, requesterEmail: mail(name), status: solvedAt ? "solved" : firstReplyAt ? "open" : "new", assignee, createdAt, firstReplyAt, solvedAt,
    }));

    return {
        listReviews({ from, to, page = 1 }) {
            const found = reviews.filter(r => (!from || r.postedAt.slice(0, 10) >= from) && (!to || r.postedAt.slice(0, 10) <= to));
            return { reviews: found.slice((page - 1) * 20, page * 20), totalCount: found.length, totalPages: Math.max(1, Math.ceil(found.length / 20)) };
        },
        getOrder({ orderNumber }) {
            const order = orders.find(o => o.orderNumber === orderNumber);
            if (!order) throw new Error("Order not found: " + orderNumber);
            return order;
        },
        listTicketsByRequester({ email }) {
            const found = tickets.filter(t => t.requesterEmail === email.toLowerCase());
            return { tickets: found.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)) };
        },
    };
}
