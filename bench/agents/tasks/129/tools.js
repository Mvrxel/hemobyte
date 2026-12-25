(now) => {
    const plans = [
        { id: "payg", name: "Pay as you go", monthlyFee: 0, includedEmails: 0, pricePerExtraThousand: 4, maxContacts: 5000, users: 1, supportLevel: "email" },
        { id: "starter", name: "Starter", monthlyFee: 12, includedEmails: 6000, pricePerExtraThousand: 3, maxContacts: 2500, users: 1, supportLevel: "email" },
        { id: "standard", name: "Standard", monthlyFee: 35, includedEmails: 20000, pricePerExtraThousand: 2, maxContacts: 10000, users: 3, supportLevel: "chat" },
        { id: "plus", name: "Plus", monthlyFee: 59, includedEmails: 50000, pricePerExtraThousand: 1, maxContacts: 25000, users: 5, supportLevel: "chat" },
        { id: "business", name: "Business", monthlyFee: 149, includedEmails: 200000, pricePerExtraThousand: 1, maxContacts: null, users: 20, supportLevel: "phone" },
    ];
    // month, campaigns, emails sent, contacts, open rate
    const rows = [
        ["2024-11", 6, 10310, 1745, 0.47],
        ["2024-12", 5, 8820, 1790, 0.44],
        ["2025-01", 3, 5460, 1838, 0.49],
        ["2025-02", 4, 7540, 1902, 0.48],
        ["2025-03", 4, 7820, 1964, 0.46],
        ["2025-04", 5, 9870, 2011, 0.45],
        ["2025-05", 4, 8240, 2085, 0.43],
        ["2025-06", 6, 12630, 2132, 0.41],
        ["2025-07", 2, 4180, 2140, 0.38],
        ["2025-08", 0, 0, 2151, null],
        ["2025-09", 6, 13350, 2438, 0.46],
        ["2025-10", 6, 15920, 2675, 0.47],
        ["2025-11", 10, 27480, 2893, 0.42],
        ["2025-12", 8, 24150, 3046, 0.4],
        ["2026-01", 3, 9060, 3058, 0.48],
        ["2026-02", 4, 12310, 3120, 0.47],
        ["2026-03", 1, 3127, 3131, 0.44],
    ];
    const months = rows.map(r => ({ month: r[0], campaigns: r[1], emailsSent: r[2], maxContacts: r[3], openRate: r[4] }));
    return {
        getAccount() {
            return { accountName: "Woolgathering by Orla", country: "IE", planId: "plus", planSince: "2024-10-21", vatRate: 0.23, nextInvoiceOn: "2026-04-01" };
        },
        listPlans() {
            return { plans };
        },
        getUsage({ from, to }) {
            if (!/^\d{4}-\d{2}$/.test(from) || !/^\d{4}-\d{2}$/.test(to)) throw new Error("from and to must look like 2025-03");
            return { months: months.filter(m => m.month >= from && m.month <= to) };
        },
    };
}
