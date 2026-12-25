(now) => {
    const customers = [
        ["CU-0713", "Ashdown Garden Machinery Ltd", "Crawley", "Neil Prosser"],
        ["CU-0744", "Finchley Road Motors", "London", null],
        ["CU-0790", "Harlow & Finch Logistics Ltd", "Felixstowe", "Bethan Rees"],
        ["CU-0791", "Harlow & Finch Properties LLP", "Ipswich", "Bethan Rees"],
        ["CU-0832", "Kingsmere Foods plc", "Reading", "Neil Prosser"],
        ["CU-0876", "Tollgate Tyres", "Colchester", null],
    ];
    // number, document date, due date, original amount, open amount, customer reference
    const items = {
        "CU-0713": [
            ["SI-104489", "2026-09-17", "2026-10-17", 1322.4, 1322.4, "AGM-771"],
            ["SI-104688", "2026-10-21", "2026-11-20", 845.88, 845.88, "AGM-790"],
        ],
        "CU-0744": [
            ["SI-104395", "2026-08-28", "2026-09-27", 612, 212, null],
        ],
        "CU-0790": [
            ["SI-104417", "2026-09-03", "2026-10-03", 3482.6, 3482.6, "PO 88124"],
            ["SI-104455", "2026-09-10", "2026-10-10", 1219.95, 1219.95, "PO 88190"],
            ["CN-20318", "2026-09-15", "2026-09-15", -412.5, -412.5, "PO 88124"],
            ["SI-104502", "2026-09-18", "2026-10-18", 7806, 7806, "PO 88231"],
            ["SI-104538", "2026-09-25", "2026-10-25", 4464.48, 2964.48, "PO 88260"],
            ["SI-104561", "2026-09-30", "2026-10-30", 5117.34, 5117.34, null],
            ["SI-104590", "2026-10-06", "2026-11-05", 894.25, 894.25, "PO 88317"],
            ["SI-104623", "2026-10-12", "2026-11-11", 6350.7, 6350.7, "PO 88342"],
            ["CN-20344", "2026-10-14", "2026-10-14", -1036.8, -1036.8, "PO 88231"],
            ["SI-104671", "2026-10-19", "2026-11-18", 4075.16, 4075.16, "PO 88390"],
            ["SI-104702", "2026-10-26", "2026-11-25", 1688.88, 1688.88, null],
            ["SI-104739", "2026-11-02", "2026-12-02", 9240, 9240, "PO 88455"],
        ],
        "CU-0791": [
            ["SI-104512", "2026-09-21", "2026-10-21", 2280, 2280, "HFP-19"],
            ["SI-104698", "2026-10-23", "2026-11-22", 2280, 2280, "HFP-20"],
        ],
        "CU-0832": [
            ["SI-104577", "2026-10-02", "2026-12-01", 15960.2, 15960.2, "4500091827"],
            ["SI-104640", "2026-10-14", "2026-12-13", 12004.8, 12004.8, "4500092266"],
            ["CN-20351", "2026-10-28", "2026-10-28", -960, -960, "4500091827"],
            ["SI-104751", "2026-11-04", "2027-01-03", 17322.36, 17322.36, "4500093010"],
        ],
        "CU-0876": [],
    };

    return {
        searchCustomers({ name }) {
            const q = name.trim().toLowerCase();
            return {
                customers: customers.filter(c => c[1].toLowerCase().indexOf(q) >= 0).map(c => {
                    let cents = 0;
                    items[c[0]].forEach(i => { cents += Math.round(i[4] * 100); });
                    return { id: c[0], name: c[1], city: c[2], accountManager: c[3], balance: cents / 100 };
                }),
            };
        },
        listOpenItems({ customerId }) {
            if (!items[customerId]) throw new Error("Unknown customer: " + customerId);
            return {
                customerId,
                items: items[customerId].map(i => ({
                    documentNumber: i[0], type: i[0].charAt(0) === "C" ? "credit_note" : "invoice",
                    documentDate: i[1], dueDate: i[2], originalAmount: i[3], openAmount: i[4], customerReference: i[5],
                })),
            };
        },
    };
}
