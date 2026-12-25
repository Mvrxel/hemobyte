(now) => {
    const terms = [
        { code: "N14", description: "14 days net", discountPercent: null, discountDays: null, netDays: 14, countsFrom: "invoice_date" },
        { code: "N30", description: "30 days net", discountPercent: null, discountDays: null, netDays: 30, countsFrom: "invoice_date" },
        { code: "D10-3", description: "3% within 10 days, 30 days net", discountPercent: 3, discountDays: 10, netDays: 30, countsFrom: "invoice_date" },
        { code: "D14-2", description: "2% within 14 days, 30 days net", discountPercent: 2, discountDays: 14, netDays: 30, countsFrom: "invoice_date" },
        { code: "D21-2R", description: "2% within 21 days of receipt, 45 days net", discountPercent: 2, discountDays: 21, netDays: 45, countsFrom: "received_date" },
        { code: "D30-15", description: "1.5% within 30 days, 60 days net", discountPercent: 1.5, discountDays: 30, netDays: 60, countsFrom: "invoice_date" },
    ];
    // supplier, supplier's number, invoice date, received date, gross amount, status, terms, cost center
    const rows = [
        ["Rheinland Kabel GmbH", "RK-260511", "2026-05-05", "2026-05-06", 18640, "approved", "D30-15", "2100"],
        ["Druckerei Sommerfeld", "2026/0388", "2026-05-05", "2026-05-06", 1249.5, "in_check", "D14-2", "1300"],
        ["Hansen Verpackungen", "H 55120", "2026-05-04", "2026-05-05", 6426, "approved", "D10-3", "2300"],
        ["Eifel Quellwasser", "EQ-90417", "2026-05-04", "2026-05-05", 386.4, "approved", "N14", "1100"],
        ["Bergmann Elektrotechnik", "BE-4471", "2026-05-04", "2026-05-05", 9877, "approved", "D14-2", "2100"],
        ["Kölner Gerüstbau AG", "KG-2026-117", "2026-05-01", "2026-05-04", 13090, "approved", "D14-2", "3200"],
        ["Zeitwerk Personalservice", "ZW-30981", "2026-04-30", "2026-05-02", 22372.8, "in_check", "N14", "4100"],
        ["Labortechnik Aurich", "LTA 7750", "2026-04-29", "2026-05-02", 31535, "approved", "D21-2R", "5100"],
        ["Hansen Verpackungen", "H 55034", "2026-04-28", "2026-04-29", 4284, "approved", "D10-3", "2300"],
        ["Stadtwerke Porz", "SWP-04-26-8812", "2026-04-28", "2026-04-30", 15230.77, "approved", "N14", "1100"],
        ["Moselland Bürobedarf", "MB-118204", "2026-04-27", "2026-04-29", 742.56, "approved", "N30", "1300"],
        ["Rheinland Kabel GmbH", "RK-260466", "2026-04-26", "2026-04-28", 27310, "approved", "D30-15", "2100"],
        ["Nordsee Spedition", "NS-66190", "2026-04-24", "2026-04-27", 5117, "disputed", "D14-2", "2300"],
        ["Druckerei Sommerfeld", "2026/0351", "2026-04-23", "2026-04-24", 2618, "approved", "D14-2", "1300"],
        ["Bergmann Elektrotechnik", "BE-4402", "2026-04-22", "2026-04-23", 7735, "approved", "D14-2", "2100"],
        ["Gartenbau Lindlar", "GL-0612", "2026-04-21", "2026-04-23", 1963.5, "approved", "N30", "1100"],
        ["Rheinland Kabel GmbH", "RK-260431", "2026-04-20", "2026-04-22", 11424, "approved", "D30-15", "2100"],
        ["Hansen Verpackungen", "H 54877", "2026-04-20", "2026-04-21", 5950, "approved", "D10-3", "2300"],
        ["Aufzugdienst Brühl", "AB-20260419", "2026-04-19", "2026-04-21", 892.5, "in_check", "N30", "1100"],
        ["Zeitwerk Personalservice", "ZW-30712", "2026-04-16", "2026-04-17", 20944, "paid", "N14", "4100"],
        ["Labortechnik Aurich", "LTA 7689", "2026-04-14", "2026-04-17", 8806, "approved", "D21-2R", "5100"],
        ["Kölner Gerüstbau AG", "KG-2026-098", "2026-04-13", "2026-04-15", 10710, "paid", "D14-2", "3200"],
        ["Labortechnik Aurich", "LTA 7655", "2026-04-08", "2026-04-10", 3927, "approved", "D21-2R", "5100"],
        ["Moselland Bürobedarf", "MB-117830", "2026-04-07", "2026-04-09", 418.88, "paid", "N30", "1300"],
        ["Kölner Gerüstbau AG", "KG-2026-091", "2026-04-07", "2026-04-08", 4760, "approved", "D14-2", "3200"],
        ["Gartenbau Lindlar", "GL-0588", "2026-04-02", "2026-04-07", 1963.5, "paid", "N30", "1100"],
        ["Druckerei Sommerfeld", "2026/0290", "2026-04-01", "2026-04-02", 3332, "paid", "D14-2", "1300"],
        ["Nordsee Spedition", "NS-65844", "2026-03-31", "2026-04-02", 6188, "paid", "D14-2", "2300"],
        ["Rheinland Kabel GmbH", "RK-260377", "2026-03-30", "2026-04-01", 9996, "paid", "D30-15", "2100"],
    ];
    const invoices = rows.map((r, i) => ({
        id: "ER-" + (26590 - i * 3), supplierName: r[0], supplierInvoiceNumber: r[1], invoiceDate: r[2], receivedDate: r[3],
        grossAmount: r[4], status: r[5], termsCode: r[6], costCenter: r[7],
    }));
    const holidays = {
        2025: [["01-01", "New Year's Day"], ["04-18", "Good Friday"], ["04-21", "Easter Monday"], ["05-01", "Labour Day"], ["05-29", "Ascension Day"], ["06-09", "Whit Monday"], ["06-19", "Corpus Christi"], ["10-03", "German Unity Day"], ["11-01", "All Saints' Day"], ["12-25", "Christmas Day"], ["12-26", "Second Christmas Day"]],
        2026: [["01-01", "New Year's Day"], ["04-03", "Good Friday"], ["04-06", "Easter Monday"], ["05-01", "Labour Day"], ["05-14", "Ascension Day"], ["05-25", "Whit Monday"], ["06-04", "Corpus Christi"], ["10-03", "German Unity Day"], ["11-01", "All Saints' Day"], ["12-25", "Christmas Day"], ["12-26", "Second Christmas Day"]],
        2027: [["01-01", "New Year's Day"], ["03-26", "Good Friday"], ["03-29", "Easter Monday"], ["05-01", "Labour Day"], ["05-06", "Ascension Day"], ["05-17", "Whit Monday"], ["05-27", "Corpus Christi"], ["10-03", "German Unity Day"], ["11-01", "All Saints' Day"], ["12-25", "Christmas Day"], ["12-26", "Second Christmas Day"]],
    };

    return {
        listInvoices({ status, page = 1 } = {}) {
            const found = invoices.filter(i => !status || i.status === status);
            return { invoices: found.slice((page - 1) * 10, page * 10), page, pageCount: Math.max(1, Math.ceil(found.length / 10)) };
        },
        listPaymentTerms() {
            return { terms };
        },
        listPublicHolidays({ year }) {
            if (!holidays[year]) throw new Error("No calendar for " + year);
            return { holidays: holidays[year].map(h => ({ date: year + "-" + h[0], name: h[1] })) };
        },
    };
}
