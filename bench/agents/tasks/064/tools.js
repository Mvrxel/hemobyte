(now) => {
    const lena = { id: "mem_lena", name: "Lena Vogt", email: "lena.vogt@example.org" };
    const tom = { id: "mem_tom", name: "Tom Aerts", email: "tom.aerts@example.org" };
    const jonas = { id: "mem_jonas", name: "Jonas Keller", email: null };
    const priya = { id: "mem_priya", name: "Priya Nair", email: "priya.n@example.org" };
    const mathilde = { id: "mem_mathilde", name: "Mathilde Roux", email: "mathilde.roux@example.org" };
    const sam = { id: "mem_sam", name: "Sam Whitlock", email: "sam.whitlock@example.org" };

    const groups = [
        { id: "grp_flat", name: "Flat Kerkstraat", currency: "EUR", createdOn: "2024-09-01", archived: false, members: [lena, tom] },
        { id: "grp_ardeche", name: "Ardèche canoe week", currency: "EUR", createdOn: "2026-05-10", archived: false, members: [lena, tom, jonas, priya, mathilde, sam] },
        { id: "grp_bday", name: "Present for Priya", currency: "EUR", createdOn: "2026-02-02", archived: true, members: [lena, tom, sam] },
    ];

    const all = [lena, tom, jonas, priya, mathilde, sam].map(m => m.id);
    const withoutJonas = [lena, tom, priya, mathilde, sam].map(m => m.id);
    const carTom = [tom, lena, priya].map(m => m.id);
    const carSam = [sam, jonas, mathilde].map(m => m.id);

    // group, date, title, amount, paid by, shared by, deleted
    const rows = [
        ["grp_bday", "2026-02-03", "Head torch", 54.9, sam.id, [lena.id, tom.id, sam.id], null],
        ["grp_ardeche", "2026-05-11", "Campsite booking fee", 45, lena.id, all, null],
        ["grp_ardeche", "2026-07-28", "Dry bags", 59.94, tom.id, all, "2026-08-03T17:22:10Z"],
        ["grp_flat", "2026-08-01", "Electricity July", 71.3, lena.id, [lena.id, tom.id], null],
        ["grp_ardeche", "2026-08-07", "Fuel Tom's car, way there", 96.3, tom.id, carTom, null],
        ["grp_ardeche", "2026-08-07", "Motorway tolls Tom", 38.4, tom.id, carTom, null],
        ["grp_ardeche", "2026-08-07", "Fuel Sam's car, way there", 88.65, sam.id, carSam, null],
        ["grp_ardeche", "2026-08-07", "Tolls", 41.4, sam.id, carSam, null],
        ["grp_ardeche", "2026-08-08", "Canoe hire, 3 boats", 432, mathilde.id, all, null],
        ["grp_ardeche", "2026-08-08", "Supermarket Aubenas", 137.46, tom.id, all, null],
        ["grp_ardeche", "2026-08-09", "Pizza in Vallon", 94.5, jonas.id, all, null],
        ["grp_ardeche", "2026-08-10", "Bakery", 18.6, mathilde.id, all, null],
        ["grp_ardeche", "2026-08-10", "Cave tour", 77.5, priya.id, [lena, tom, jonas, priya, sam].map(m => m.id), null],
        ["grp_ardeche", "2026-08-11", "Campsite first 4 nights", 255.6, lena.id, all, null],
        ["grp_ardeche", "2026-08-12", "Groceries Ruoms", 82.35, sam.id, withoutJonas, null],
        ["grp_ardeche", "2026-08-13", "Ice cream", 21, lena.id, [lena, priya, mathilde, sam].map(m => m.id), null],
        ["grp_ardeche", "2026-08-14", "Last dinner", 168, priya.id, withoutJonas, null],
        ["grp_ardeche", "2026-08-15", "Campsite last 4 nights", 213, lena.id, withoutJonas, null],
        ["grp_ardeche", "2026-08-15", "Fuel Tom's car, way back", 90.15, tom.id, carTom, null],
        ["grp_ardeche", "2026-08-15", "Fuel Sam's car, way back", 84.6, sam.id, [sam.id, mathilde.id], null],
        ["grp_ardeche", "2026-08-16", "Sun cream and plasters", 31.8, priya.id, all, null],
        ["grp_flat", "2026-08-20", "Internet August", 39.99, tom.id, [lena.id, tom.id], null],
    ];
    const expenses = rows.map(([groupId, date, title, amount, paidBy, splitBetween, deletedAt], i) => ({
        groupId,
        expense: { id: "exp_" + (7001 + i), date, title, amount, paidBy, splitBetween, addedBy: paidBy, deletedAt },
    }));

    const paybacks = [
        { groupId: "grp_ardeche", payback: { id: "pay_311", date: "2026-08-14", from: jonas.id, to: mathilde.id, amount: 60, method: "bank_transfer" } },
        { groupId: "grp_ardeche", payback: { id: "pay_318", date: "2026-08-16", from: priya.id, to: lena.id, amount: 100, method: "cash" } },
        { groupId: "grp_bday", payback: { id: "pay_207", date: "2026-02-09", from: tom.id, to: sam.id, amount: 18.3, method: "other" } },
    ];

    const messages = [];
    const check = groupId => {
        if (!groups.some(g => g.id === groupId)) throw new Error("Group not found: " + groupId);
    };

    return {
        listGroups() {
            return { groups: groups.map(g => ({ ...g })) };
        },
        listExpenses({ groupId }) {
            check(groupId);
            return { expenses: expenses.filter(e => e.groupId === groupId).map(e => ({ ...e.expense })) };
        },
        listPaybacks({ groupId }) {
            check(groupId);
            return { paybacks: paybacks.filter(p => p.groupId === groupId).map(p => ({ ...p.payback })) };
        },
        postMessage({ groupId, text }) {
            check(groupId);
            if (!text) throw new Error("Message is empty");
            messages.push({ groupId, text });
            return { messageId: "msg_" + (5400 + messages.length), status: "sent" };
        },
    };
}
