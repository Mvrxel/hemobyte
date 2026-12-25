(now) => {
    const jonas = "mem_jonas", priya = "mem_priya", tom = "mem_tom", ellie = "mem_ellie", marta = "mem_marta", ben = "mem_ben";
    const groups = [
        {
            id: "grp_51c0", name: "Flat 4B", currency: "GBP", createdAt: "2023-09-02T10:11:00Z", archived: false,
            members: [
                { id: priya, name: "Priya Nair", email: "priya.nair@mailbox.example" },
                { id: "mem_dan", name: "Dan Fowler", email: "danf@mailbox.example" },
            ],
        },
        {
            id: "grp_8e27", name: "Ski week Zillertal 2026", currency: "EUR", createdAt: "2025-10-19T18:40:00Z", archived: false,
            members: [
                { id: jonas, name: "Jonas Albrecht", email: "jonas@albrecht.example" },
                { id: priya, name: "Priya Nair", email: "priya.nair@mailbox.example" },
                { id: tom, name: "Tom Whitaker", email: "tom.whitaker@mailbox.example" },
                { id: ellie, name: "Ellie Whitaker", email: null },
                { id: marta, name: "Marta Kowalska", email: "marta.k@mailbox.example" },
                { id: ben, name: "Ben Osei", email: "ben.osei@mailbox.example" },
            ],
        },
        {
            id: "grp_2a9f", name: "Lisbon long weekend", currency: "EUR", createdAt: "2024-04-08T07:25:00Z", archived: true,
            members: [
                { id: priya, name: "Priya Nair", email: "priya.nair@mailbox.example" },
                { id: marta, name: "Marta Kowalska", email: "marta.k@mailbox.example" },
            ],
        },
    ];

    const even = ids => ids.map(id => ({ memberId: id, shares: 1 }));
    const all = [jonas, priya, tom, ellie, marta, ben];
    const skiers = [jonas, priya, tom, marta, ben];
    const exp = (id, date, description, category, amount, currency, paidBy, split, deletedAt) =>
        ({ id: id, description: description, category: category, amount: amount, currency: currency, paidBy: paidBy, date: date, split: split, deletedAt: deletedAt || null });

    // Newest first.
    const skiExpenses = [
        exp("ex_1031", "2026-02-21", "Parking at Stansted", "transport", 94.5, "GBP", tom, even([tom, ellie, ben])),
        exp("ex_1030", "2026-02-21", "Sandwiches and coffee at the airport", "food", 47.8, "EUR", marta, even(all)),
        exp("ex_1029", "2026-02-21", "Fuel for the hire van", "transport", 71.36, "EUR", jonas, even(all)),
        exp("ex_1028", "2026-02-20", "Last dinner at Gasthof Post", "food", 268.4, "EUR", priya, even(all)),
        exp("ex_1027", "2026-02-20", "Tip for the chalet cleaner", "accommodation", 40, "EUR", marta, even(all)),
        exp("ex_1026", "2026-02-19", "Toboggan hire", "activities", 54, "EUR", ben, even([priya, ellie, marta, ben])),
        exp("ex_1025", "2026-02-19", "Lunch at the Kristallhütte", "food", 131.7, "EUR", jonas, even(skiers)),
        exp("ex_1024", "2026-02-19", "Lunch at the Kristallhütte", "food", 131.7, "EUR", jonas, even(all), "2026-02-19T18:02:44Z"),
        exp("ex_1023", "2026-02-18", "Thermal baths for two", "activities", 63, "EUR", ellie, even([ellie, marta])),
        exp("ex_1022", "2026-02-18", "Groceries, Spar Mayrhofen", "food", 112.93, "EUR", ben, even(all)),
        exp("ex_1021", "2026-02-17", "Pizza night", "food", 98.5, "EUR", tom, even(all)),
        exp("ex_1020", "2026-02-17", "New ski gloves for Ben", "other", 45.99, "EUR", marta, even([ben])),
        exp("ex_1019", "2026-02-16", "Hut lunch and hot chocolate", "food", 87.2, "EUR", priya, even(skiers)),
        exp("ex_1018", "2026-02-16", "Beginner lesson for Ellie", "activities", 85, "EUR", jonas, even([ellie])),
        exp("ex_1017", "2026-02-15", "Ski passes, 6 days", "activities", 1642.5, "EUR", marta, even(skiers)),
        exp("ex_1016", "2026-02-15", "Ski and boot hire", "activities", 534, "EUR", ben, [
            { memberId: priya, shares: 1 }, { memberId: tom, shares: 1 }, { memberId: ellie, shares: 1 }, { memberId: ben, shares: 1 },
        ]),
        exp("ex_1015", "2026-02-14", "Groceries, first big shop", "food", 187.64, "EUR", ellie, even(all)),
        exp("ex_1014", "2026-02-14", "Motorway sticker and tolls", "transport", 24.3, "EUR", jonas, even(all)),
        exp("ex_1013", "2026-02-14", "Snacks for the flight", "food", 22.75, "GBP", priya, even([priya, tom, ellie, ben])),
        exp("ex_1012", "2026-01-28", "Hire van, 7 days", "transport", 612, "EUR", jonas, even(all)),
        exp("ex_1011", "2026-01-12", "Travel insurance, group policy", "other", 138.6, "GBP", tom, even([priya, tom, ellie, ben])),
        exp("ex_1010", "2025-12-03", "Hold bags for skis", "transport", 176, "GBP", ben, even([tom, ben])),
        exp("ex_1009", "2025-11-22", "Flights London to Munich", "transport", 523.92, "GBP", priya, even([priya, tom, ellie, ben])),
        exp("ex_1008", "2025-11-22", "Flight for Marta", "transport", 118.4, "EUR", marta, even([marta]), "2025-11-23T08:15:10Z"),
        exp("ex_1007", "2025-11-03", "Chalet, second half", "accommodation", 1290, "EUR", marta, [
            { memberId: jonas, shares: 2 }, { memberId: priya, shares: 2 }, { memberId: tom, shares: 1 },
            { memberId: ellie, shares: 1 }, { memberId: marta, shares: 2 }, { memberId: ben, shares: 2 },
        ]),
        exp("ex_1006", "2025-10-20", "Chalet, deposit", "accommodation", 1290, "EUR", jonas, [
            { memberId: jonas, shares: 2 }, { memberId: priya, shares: 2 }, { memberId: tom, shares: 1 },
            { memberId: ellie, shares: 1 }, { memberId: marta, shares: 2 }, { memberId: ben, shares: 2 },
        ]),
    ];
    const flatExpenses = [
        exp("ex_0990", "2026-02-10", "Broadband", "other", 32, "GBP", priya, even([priya, "mem_dan"])),
        exp("ex_0941", "2026-01-29", "Washing machine repair", "other", 85, "GBP", "mem_dan", even([priya, "mem_dan"])),
    ];
    const expensesOf = { grp_8e27: skiExpenses, grp_51c0: flatExpenses, grp_2a9f: [] };
    const paymentsOf = {
        grp_8e27: [
            { id: "pay_310", from: ben, to: marta, amount: 250, currency: "EUR", date: "2025-11-05", note: "towards the chalet" },
            { id: "pay_322", from: tom, to: priya, amount: 260, currency: "GBP", date: "2025-11-24", note: "flights Tom + Ellie" },
            { id: "pay_347", from: priya, to: marta, amount: 300, currency: "EUR", date: "2026-02-16", note: null },
        ],
        grp_51c0: [],
        grp_2a9f: [],
    };

    // Pounds to euros, banking days only.
    const poundRates = [
        ["2025-10-31", 1.1364], ["2025-11-03", 1.1389], ["2025-11-21", 1.1352], ["2025-11-24", 1.1368], ["2025-12-02", 1.1391], ["2025-12-03", 1.1416],
        ["2026-01-09", 1.1532], ["2026-01-12", 1.1547], ["2026-01-28", 1.1518], ["2026-02-13", 1.1486], ["2026-02-16", 1.1479], ["2026-02-17", 1.1463],
        ["2026-02-18", 1.147], ["2026-02-19", 1.1455], ["2026-02-20", 1.1442],
    ];

    const messages = [];
    const groupOf = groupId => {
        const group = groups.filter(g => g.id === groupId)[0];
        if (!group) throw new Error("Unknown group: " + groupId);
        return group;
    };

    return {
        listGroups() {
            return { groups: groups };
        },
        listExpenses({ groupId, page = 1 }) {
            const found = expensesOf[groupOf(groupId).id];
            return { expenses: found.slice((page - 1) * 20, page * 20), nextPage: page * 20 < found.length ? page + 1 : null };
        },
        listPayments({ groupId }) {
            return { payments: paymentsOf[groupOf(groupId).id] };
        },
        getExchangeRate({ from, to, date }) {
            if (["EUR", "GBP"].indexOf(from) < 0 || ["EUR", "GBP"].indexOf(to) < 0) throw new Error("Unknown currency");
            const known = poundRates.filter(r => r[0] <= date);
            if (known.length === 0) throw new Error("No rate for " + date);
            const pound = known[known.length - 1][1];
            const rate = from === to ? 1 : from === "GBP" ? pound : Math.round(100000 / pound) / 100000;
            return { from: from, to: to, date: date, rate: rate };
        },
        postGroupMessage({ groupId, text }) {
            groupOf(groupId);
            if (typeof text !== "string" || text.length === 0) throw new Error("The message is empty");
            messages.push({ groupId: groupId, text: text });
            return { messageId: "msg_" + (7000 + messages.length), postedAt: "2026-02-22T19:10:00Z" };
        },
    };
}
