(now) => {
    const accounts = [
        { id: "acc_7Q2", name: "Marit", iban: "NL20INGB0001234567", type: "current", holders: ["Marit de Wit"], balance: 1384.22 },
        { id: "acc_7Q9", name: "Joint account", iban: "NL74INGB0007654321", type: "current", holders: ["Marit de Wit", "Joost Hendriks"], balance: 2210.48 },
        { id: "acc_8B1", name: "Holiday savings", iban: "NL51INGB0002468135", type: "savings", holders: ["Marit de Wit", "Joost Hendriks"], balance: 3150 },
    ];
    const marit = { last4: "4418", holder: "Marit de Wit" };
    const joost = { last4: "9073", holder: "Joost Hendriks" };

    // account, date, name, city, amount, method, card, description
    const rows = [
        ["acc_7Q9", "2026-12-01", "Woonstede Verhuur", null, -1285, "direct_debit", null, "Rent December"],
        ["acc_7Q9", "2026-12-01", "Albert Heijn 1521", "Utrecht", -48.17, "card", marit, null],
        ["acc_7Q9", "2026-11-30", "Jumbo Amsterdamsestraatweg", "Utrecht", -36.82, "card", joost, null],
        ["acc_7Q9", "2026-11-28", "HEMA", "Utrecht", -22.5, "card", marit, null],
        ["acc_7Q9", "2026-11-28", "Bakkerij Bos", "Utrecht", -9.35, "card", marit, null],
        ["acc_7Q9", "2026-11-27", "Vattenfall", null, -164, "direct_debit", null, "Energy November"],
        ["acc_7Q9", "2026-11-26", "Albert Heijn 1521", "Utrecht", -71.06, "card", joost, null],
        ["acc_7Q9", "2026-11-25", "M de Wit", null, 1450, "transfer", null, "Household money"],
        ["acc_7Q9", "2026-11-25", "J Hendriks", null, 1450, "transfer", null, "Household money"],
        ["acc_7Q9", "2026-11-22", "Praxis", "Utrecht", -64.95, "card", joost, null],
        ["acc_7Q9", "2026-11-21", "Albert Heijn 1521", "Utrecht", -83.4, "card", marit, null],
        ["acc_7Q9", "2026-11-20", "Etos", "Utrecht", -17.28, "card", marit, null],
        ["acc_7Q9", "2026-11-19", "Zwemschool De Dolfijn", null, -58, "direct_debit", null, "Lessons Fenna November"],
        ["acc_7Q9", "2026-11-17", "Jumbo Amsterdamsestraatweg", "Utrecht", -54.61, "card", joost, null],
        ["acc_7Q9", "2026-11-15", "Ziggo", null, -52.5, "direct_debit", null, "Internet and TV"],
        ["acc_7Q9", "2026-11-14", "Albert Heijn 1521", "Utrecht", -66.73, "card", marit, null],
        ["acc_7Q9", "2026-11-14", "Intratuin", "Nieuwegein", -64.9, "card", joost, null],
        ["acc_7Q9", "2026-11-13", "Kruidvat", "Utrecht", -14.97, "card", marit, null],
        ["acc_7Q9", "2026-11-11", "Bruna", "Utrecht", -12.99, "card", marit, null],
        ["acc_7Q9", "2026-11-10", "Jumbo Amsterdamsestraatweg", "Utrecht", -61.38, "card", joost, null],
        ["acc_7Q9", "2026-11-08", "Restaurant Kasteel Oudaen", "Utrecht", -96.4, "card", joost, null],
        ["acc_7Q9", "2026-11-07", "Decathlon", "Utrecht", -39.98, "card", marit, null],
        ["acc_7Q9", "2026-11-07", "Albert Heijn 1521", "Utrecht", -77.19, "card", marit, null],
        ["acc_7Q9", "2026-11-05", "Gemeente Utrecht", null, -41.25, "direct_debit", null, "Local taxes, term 9 of 10"],
        ["acc_7Q9", "2026-11-03", "Schoenen Van Dijk", "Utrecht", -69.9, "card", marit, null],
        ["acc_7Q9", "2026-11-02", "Woonstede Verhuur", null, -1285, "direct_debit", null, "Rent November"],
        ["acc_7Q9", "2026-10-31", "Albert Heijn 1521", "Utrecht", -59.02, "card", joost, null],
        ["acc_7Q9", "2026-10-29", "Vattenfall", null, -164, "direct_debit", null, "Energy October"],
        ["acc_7Q9", "2026-10-24", "Blokker", "Utrecht", -18.49, "card", marit, null],
        ["acc_7Q9", "2026-10-23", "M de Wit", null, 1450, "transfer", null, "Household money"],
        ["acc_7Q9", "2026-10-23", "J Hendriks", null, 1450, "transfer", null, "Household money"],
        ["acc_7Q9", "2026-10-17", "IKEA", "Utrecht", -143.85, "card", joost, null],
        ["acc_7Q2", "2026-11-25", "Joint account", null, -1450, "transfer", null, "Household money"],
        ["acc_7Q2", "2026-11-24", "Stichting Zorggroep Domstad", null, 2896.41, "transfer", null, "Salary November"],
        ["acc_7Q2", "2026-11-18", "NS Reizigers", null, -87.6, "direct_debit", null, "Train travel October"],
        ["acc_7Q2", "2026-11-12", "Boekhandel Broese", "Utrecht", -31.98, "card", { last4: "2260", holder: "Marit de Wit" }, null],
        ["acc_7Q2", "2026-11-06", "Kapsalon Haarwerk", "Utrecht", -46.5, "card", { last4: "2260", holder: "Marit de Wit" }, null],
        ["acc_8B1", "2026-11-01", "Transfer from joint account", null, 150, "transfer", null, "Monthly saving"],
        ["acc_8B1", "2026-10-01", "Transfer from joint account", null, 150, "transfer", null, "Monthly saving"],
    ];
    const transactions = rows.map(([accountId, date, name, city, amount, method, card, description], i) => ({
        accountId,
        transaction: { id: "trx_" + (583920 - i * 17), date, name, city, amount, method, card, description },
    }));

    return {
        listAccounts() {
            return { accounts: accounts.map(a => ({ ...a })) };
        },
        searchTransactions({ accountId, from, to, minAmount, maxAmount, text }) {
            if (!accounts.some(a => a.id === accountId)) throw new Error("Account not found: " + accountId);
            const found = transactions
                .filter(t => t.accountId === accountId)
                .map(t => t.transaction)
                .filter(t =>
                    (!from || t.date >= from) &&
                    (!to || t.date <= to) &&
                    (typeof minAmount !== "number" || Math.abs(t.amount) >= minAmount) &&
                    (typeof maxAmount !== "number" || Math.abs(t.amount) <= maxAmount) &&
                    (!text || (t.name + " " + (t.description || "")).toLowerCase().indexOf(text.toLowerCase()) >= 0));
            return { transactions: found.slice(0, 100).map(t => ({ ...t })) };
        },
    };
}
