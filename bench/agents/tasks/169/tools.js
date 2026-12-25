(now) => {
    const days = ["2026-09-01", "2026-09-02", "2026-09-03", "2026-09-04", "2026-09-07", "2026-09-08", "2026-09-09", "2026-09-10", "2026-09-11", "2026-09-14"];
    // Last column: closing balance on 2026-09-14, null when that statement has not arrived.
    const rows = [
        ["ba_101", "Main CHF", "Aldenbruck AG", "Zürcher Handelsbank", "CH", "CHF", "4410", 500000, "active", 1284310.55],
        ["ba_102", "Payroll Winterthur", "Aldenbruck AG", "Zürcher Handelsbank", "CH", "CHF", "4428", 150000, "active", 96420.15],
        ["ba_103", "EUR collections", "Aldenbruck AG", "Zürcher Handelsbank", "CH", "EUR", "4436", null, "active", 0],
        ["ba_104", "USD trading", "Aldenbruck AG", "Banque du Rhône", "CH", "USD", "9071", 250000, "active", 611872.4],
        ["ba_105", "Old escrow Baden", "Aldenbruck AG", "Banque du Rhône", "CH", "CHF", "9012", 20000, "closed", null],
        ["ba_110", "Main Germany", "Aldenbruck GmbH", "Rheinische Kreditbank", "DE", "EUR", "3307", 400000, "active", 872004.18],
        ["ba_111", "Payroll Essen", "Aldenbruck GmbH", "Rheinische Kreditbank", "DE", "EUR", "3315", 120000, "active", 120000],
        ["ba_112", "Tax and customs", "Aldenbruck GmbH", "Sparkasse Ruhrtal", "DE", "EUR", "7781", 50000, "active", 31877.62],
        ["ba_120", "Main France", "Aldenbruck SAS", "Crédit Lyonnais du Sud", "FR", "EUR", "2045", 200000, "active", 268190.03],
        ["ba_121", "Payroll Lyon", "Aldenbruck SAS", "Crédit Lyonnais du Sud", "FR", "EUR", "2052", 80000, "active", 94115.7],
        ["ba_130", "Main UK", "Aldenbruck Ltd", "Severn & Mersey Bank", "GB", "GBP", "6620", 150000, "active", 143208.9],
        ["ba_131", "Card settlements", "Aldenbruck Ltd", "Severn & Mersey Bank", "GB", "GBP", "6638", null, "active", 8812.44],
        ["ba_140", "Main US", "Aldenbruck Inc.", "First Keystone Bank", "US", "USD", "1184", 600000, "active", 1940226.71],
        ["ba_141", "Payroll Allentown", "Aldenbruck Inc.", "First Keystone Bank", "US", "USD", "1192", 200000, "active", null],
        ["ba_142", "Health plan claims", "Aldenbruck Inc.", "First Keystone Bank", "US", "USD", "1200", 75000, "active", 82540.09],
        ["ba_150", "Main Japan", "Aldenbruck K.K.", "Kansai Shogyo Bank", "JP", "JPY", "5503", 30000000, "active", 24618400],
        ["ba_160", "Main Poland", "Aldenbruck Sp. z o.o.", "Bank Wielkopolski", "PL", "PLN", "8246", 500000, "active", 733905.36],
        ["ba_161", "Payroll Poznan", "Aldenbruck Sp. z o.o.", "Bank Wielkopolski", "PL", "PLN", "8253", 300000, "active", -18250.4],
        ["ba_170", "Main Sweden", "Aldenbruck AB", "Mälarbanken", "SE", "SEK", "0961", 1000000, "active", 2415077],
        ["ba_171", "Pension premiums", "Aldenbruck AB", "Mälarbanken", "SE", "SEK", "0979", 250000, "active", 251300.5],
    ];
    const accounts = rows.map(r => ({
        id: r[0], name: r[1], company: r[2], bankName: r[3], country: r[4], currency: r[5], accountNumberLast4: r[6], minimumBalance: r[7], status: r[8],
    }));

    // Works back from the last day with a fixed pattern of movements. Whole cents.
    const balances = {};
    rows.forEach((r, n) => {
        if (r[8] === "closed") return;
        const last = days.length - 1;
        const step = r[5] === "JPY" ? 1000 : 1;
        let closing = r[9] === null ? 21440315 : Math.round(r[9] * 100);
        for (let d = last; d >= 0; d--) {
            const zero = r[0] === "ba_103";
            const totalCredits = (60000 + (n * 4801 + d * 7717) % 90000) * 10 * step;
            const totalDebits = zero ? totalCredits : (60000 + (n * 6007 + d * 5209) % 90000) * 10 * step;
            const opening = closing - totalCredits + totalDebits;
            if (!(d === last && r[9] === null)) {
                balances[r[0] + " " + days[d]] = {
                    accountId: r[0], date: days[d], openingBalance: opening / 100, totalCredits: totalCredits / 100, totalDebits: totalDebits / 100, closingBalance: closing / 100,
                };
            }
            closing = opening;
        }
    });

    const base = { CHF: 0.9382, GBP: 0.8655, USD: 1.1724, JPY: 172.85, PLN: 4.2530, SEK: 10.9460 };

    return {
        listBankAccounts({ status, company } = {}) {
            return { accounts: accounts.filter(a => (!status || a.status === status) && (!company || a.company === company)) };
        },
        getDailyBalance({ accountId, date }) {
            if (!accounts.find(a => a.id === accountId)) throw new Error("Unknown account: " + accountId);
            if (date < "2026-09-01") throw new Error("No statements before 2026-09-01");
            return { balance: balances[accountId + " " + date] || null };
        },
        getExchangeRates({ date }) {
            const d = days.indexOf(date);
            if (d < 0) throw new Error("No reference rates for " + date);
            const rates = {};
            for (const currency in base) {
                rates[currency] = Math.round(base[currency] * (1 + (9 - d) * 0.0007) * 10000) / 10000;
            }
            return { base: "EUR", date, rates };
        },
    };
}
