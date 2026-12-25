(now) => {
    const group = "Klinikverbund Niederrhein";
    const customers = [
        { id: "KD-30114", name: "St. Josef Krankenhaus Moers", city: "Moers", purchasingGroup: group, status: "active", customerSince: "2011-03-01" },
        { id: "KD-30127", name: "Marienhospital Wesel", city: "Wesel", purchasingGroup: group, status: "active", customerSince: "2012-09-15" },
        { id: "KD-30250", name: "Klinik am Stadtpark Kleve", city: "Kleve", purchasingGroup: group, status: "active", customerSince: "2014-01-01" },
        { id: "KD-30388", name: "Krankenhaus Geldern", city: "Geldern", purchasingGroup: group, status: "active", customerSince: "2016-05-01" },
        { id: "KD-30391", name: "Evangelisches Krankenhaus Dinslaken", city: "Dinslaken", purchasingGroup: group, status: "inactive", customerSince: "2016-05-01" },
        { id: "KD-31046", name: "Reha-Zentrum Xanten", city: "Xanten", purchasingGroup: group, status: "active", customerSince: "2021-02-01" },
        { id: "KD-31702", name: "Tagesklinik Kamp-Lintfort", city: "Kamp-Lintfort", purchasingGroup: group, status: "active", customerSince: "2026-01-05" },
        { id: "KD-30865", name: "Niederrhein-Apotheke Wesel", city: "Wesel", purchasingGroup: null, status: "active", customerSince: "2019-08-01" },
        { id: "KD-30902", name: "Pflegedienst Niederrhein GmbH", city: "Krefeld", purchasingGroup: "Pflege-Einkauf West", status: "active", customerSince: "2020-04-01" },
        { id: "KD-31210", name: "Stadtklinik Münster", city: "Münster", purchasingGroup: null, status: "active", customerSince: "2022-06-01" },
    ];
    // customer number, smallest invoice in cents, invoices per month, first and last month
    const plans = [
        ["KD-30114", 1446500, 2, "2024-11", "2026-01"],
        ["KD-30127", 1610000, 1, "2024-11", "2026-01"],
        ["KD-30250", 912000, 1, "2024-11", "2026-01"],
        ["KD-30388", 545000, 1, "2024-11", "2026-01"],
        ["KD-30391", 480000, 1, "2024-11", "2025-06"],
        ["KD-31046", 163000, 1, "2024-11", "2026-01"],
        ["KD-31702", 210000, 1, "2026-01", "2026-01"],
        ["KD-30865", 94000, 1, "2024-11", "2026-01"],
        ["KD-30902", 71000, 1, "2024-11", "2026-01"],
        ["KD-31210", 1120000, 1, "2024-11", "2026-01"],
    ];
    const months = ["2024-11", "2024-12", "2025-01", "2025-02", "2025-03", "2025-04", "2025-05", "2025-06", "2025-07", "2025-08", "2025-09", "2025-10", "2025-11", "2025-12", "2026-01", "2026-02"];
    const cancelled = ["RE-2503-30127-1", "RE-2509-30114-2"];
    const invoices = [];
    plans.forEach(([customerId, smallest, perMonth, first, last], c) => {
        months.forEach((month, m) => {
            if (month < first || month > last) return;
            for (let k = 1; k <= perMonth; k++) {
                const id = "RE-" + month.slice(2, 4) + month.slice(5) + "-" + customerId.slice(3) + "-" + k;
                const net = smallest + ((m * 37 + k * 53 + c * 19) % 41) * 18735;
                const vat = Math.round(net * 0.19);
                const day = k === 1 ? "08" : "22";
                invoices.push({
                    id,
                    customerId,
                    invoiceDate: month + "-" + day,
                    dueDate: (months[m + 1] || "2026-03") + "-" + day,
                    netAmount: net / 100,
                    vatAmount: vat / 100,
                    grossAmount: (net + vat) / 100,
                    status: cancelled.includes(id) ? "cancelled" : month >= "2025-12" ? "open" : "paid",
                });
            }
        });
    });
    const credit = (id, customerId, invoiceId, issuedOn, cents, reason) =>
        ({ id, customerId, invoiceId, issuedOn, netAmount: cents / 100, vatAmount: Math.round(cents * 0.19) / 100, reason });
    const creditNotes = [
        credit("GS-2025-0011", "KD-30250", "RE-2412-30250-1", "2025-01-17", 134250, "Wrong size delivered"),
        credit("GS-2025-0038", "KD-30114", "RE-2502-30114-1", "2025-03-04", 486090, "Pallet damaged in transit"),
        credit("GS-2025-0072", "KD-30391", "RE-2505-30391-1", "2025-06-26", 391500, "Return of stock before closure"),
        credit("GS-2025-0090", "KD-30127", "RE-2507-30127-1", "2025-08-12", 218875, "Price corrected"),
        credit("GS-2025-0104", "KD-30114", "RE-2510-30114-2", "2025-11-05", 652040, "Batch recall, sterile gloves"),
        credit("GS-2026-0003", "KD-30388", "RE-2512-30388-1", "2026-01-14", 97460, "Short delivery"),
    ];
    const check = id => {
        if (!customers.some(c => c.id === id)) throw new Error("Unknown customer: " + id);
    };
    const inRange = (day, from, to) => (!from || day >= from.slice(0, 10)) && (!to || day <= to.slice(0, 10));
    return {
        searchCustomers({ text }) {
            const wanted = String(text).toLowerCase().trim();
            return {
                customers: customers
                    .filter(c => (c.name + "\n" + c.city + "\n" + (c.purchasingGroup || "")).toLowerCase().includes(wanted))
                    .map(c => ({ ...c })),
            };
        },
        listInvoices({ customerId, from, to, page = 1 }) {
            check(customerId);
            const found = invoices.filter(i => i.customerId === customerId && inRange(i.invoiceDate, from, to));
            return { invoices: found.slice((page - 1) * 20, page * 20).map(i => ({ ...i })), nextPage: page * 20 < found.length ? page + 1 : null };
        },
        listCreditNotes({ customerId, from, to }) {
            check(customerId);
            return { creditNotes: creditNotes.filter(n => n.customerId === customerId && inRange(n.issuedOn, from, to)).map(n => ({ ...n })) };
        },
    };
}
