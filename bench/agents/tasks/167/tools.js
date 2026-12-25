(now) => {
    const budgets = [];
    for (const [name, code, owner, amounts] of [
        ["Goodwill", "GW", "Ingrid Aalto", [7500, 7500, 12000, 8250]],
        ["Training", "TR", "Ingrid Aalto", [3000, 3000, 1500, 4500]],
        ["Interpreters", "IP", "Jonas Rehn", [900, 900, 2200, 900]],
    ]) {
        amounts.forEach((amount, i) => budgets.push({ id: "CC26-" + code + "-Q" + (i + 1), name, year: 2026, quarter: i + 1, amount, owner }));
    }

    const rows = [
        ["CC26-GW-Q3", "NB4K7Q", "Olaf Brandt", "delay", 60, "paid", "Mika", "2026-09-18", "2026-09-24"],
        ["CC26-GW-Q3", "NB9T2C", "Rachel Lindon", "cabin", 145.5, "paid", "Sanna", "2026-09-28", "2026-10-05"],
        ["CC26-GW-Q4", "NC1P8D", "Tomasz Zielinski", "delay", 40, "paid", "Mika", "2026-10-01", "2026-10-07"],
        ["CC26-GW-Q4", "NC1V3H", "Birgit Haas", "cancelled_sailing", 318.6, "paid", "Sanna", "2026-10-02", "2026-10-09"],
        ["CC26-GW-Q4", "NC2F6L", "Familie Oosterhuis", "cancelled_sailing", 472, "paid", "Sanna", "2026-10-02", "2026-10-09"],
        ["CC26-GW-Q4", "NC2R5B", "Liam Carmody", "food", 27.9, "paid", "Petter", "2026-10-05", "2026-10-12"],
        ["CC26-GW-Q4", "NC3J9W", "Elina Koskinen", "cabin", 189, "paid", "Mika", "2026-10-06", "2026-10-14"],
        ["CC26-GW-Q4", "NC3X4M", "Piotr Wrona", "other", 250, "declined", "Petter", "2026-10-08", null],
        ["CC26-GW-Q4", "NC4D7S", "Annika Sjöberg", "delay", 40, "paid", "Mika", "2026-10-09", "2026-10-15"],
        ["CC26-GW-Q4", "NC5G2Z", "Kaufmann Reisen GmbH", "cancelled_sailing", 1264.8, "paid", "Sanna", "2026-10-12", "2026-10-21"],
        ["CC26-GW-Q4", "NC5Q8K", "Hugo Marchetti", "lost_property", 85, "withdrawn", "Petter", "2026-10-13", null],
        ["CC26-GW-Q4", "NC6B3T", "Saoirse Flynn", "cabin", 112.5, "paid", "Mika", "2026-10-15", "2026-10-22"],
        ["CC26-GW-Q4", "NC6W9P", "Mats Ekdahl", "delay", 60, "paid", "Mika", "2026-10-16", "2026-10-22"],
        ["CC26-GW-Q4", "NC7H5F", "Greta Nilsen", "food", 34.4, "paid", "Petter", "2026-10-19", "2026-10-27"],
        ["CC26-GW-Q4", "NC7N1R", "Yvonne de Wit", "cabin", 236, "declined", "Sanna", "2026-10-20", null],
        ["CC26-GW-Q4", "NC8C6J", "Vereniging Zeezicht", "cancelled_sailing", 890, "paid", "Sanna", "2026-10-23", "2026-11-02"],
        ["CC26-GW-Q4", "NC8M4V", "Arto Virtanen", "delay", 40, "paid", "Mika", "2026-10-26", "2026-11-02"],
        ["CC26-GW-Q4", "NC9L2X", "Claire Dubois", "lost_property", 129.95, "paid", "Petter", "2026-10-29", "2026-11-05"],
        ["CC26-GW-Q4", "ND1S7G", "Stefan Wolter", "cabin", 178.2, "paid", "Mika", "2026-11-02", "2026-11-10"],
        ["CC26-GW-Q4", "ND2K8N", "Emma Haugen", "delay", 60, "paid", "Mika", "2026-11-04", "2026-11-11"],
        ["CC26-GW-Q4", "ND2Z5C", "Paavo Laine", "other", 75, "declined", "Petter", "2026-11-05", null],
        ["CC26-GW-Q4", "ND3T9Q", "Marlies Vogt", "cancelled_sailing", 405.4, "paid", "Sanna", "2026-11-09", "2026-11-18"],
        ["CC26-GW-Q4", "ND4B6H", "Declan Moore", "food", 22.75, "approved", "Petter", "2026-11-12", null],
        ["CC26-GW-Q4", "ND5R3D", "Skolresor Mitt AB", "cancelled_sailing", 1130, "approved", "Sanna", "2026-11-16", null],
        ["CC26-GW-Q4", "ND6F1L", "Ines Carvalho", "cabin", 164, "pending", "Mika", "2026-11-19", null],
        ["CC26-GW-Q4", "ND6V8W", "Henrik Dahl", "delay", 60, "approved", "Mika", "2026-11-20", null],
        ["CC26-GW-Q4", "ND7P4S", "Familie Brückner", "cancelled_sailing", 538.5, "pending", "Sanna", "2026-11-23", null],
        ["CC26-GW-Q4", "ND8G9B", "Nora Whelan", "lost_property", 96.8, "pending", "Petter", "2026-11-25", null],
    ];
    const payments = rows
        .map(([budgetId, bookingRef, customerName, reason, amount, status, requestedBy, requestedOn, paidOn], i) => ({
            budgetId,
            payment: { id: "GWP-" + (3310 + i), bookingRef, customerName, reason, amount, status, requestedBy, requestedOn, paidOn },
        }));

    return {
        listBudgets({ year }) {
            return { budgets: budgets.filter(b => b.year === year) };
        },
        listGoodwillPayments({ budgetId }) {
            if (!budgets.some(b => b.id === budgetId)) throw new Error("Unknown budget " + budgetId);
            return { payments: payments.filter(p => p.budgetId === budgetId).map(p => p.payment) };
        },
    };
}
