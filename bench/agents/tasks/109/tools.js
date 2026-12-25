(now) => {
    const accounts = [
        { number: "6110", name: "Salaries - nursing", type: "expense", active: true },
        { number: "6115", name: "Overtime - nursing", type: "expense", active: true },
        { number: "6240", name: "Agency nurses", type: "expense", active: true },
        { number: "6245", name: "Agency physicians (locum)", type: "expense", active: true },
        { number: "6250", name: "Recruitment agency fees", type: "expense", active: true },
        { number: "6310", name: "Medical supplies", type: "expense", active: true },
        { number: "4010", name: "Inpatient revenue", type: "revenue", active: true },
    ];
    const centers = [
        ["3110", "Emergency Department", 61400],
        ["3125", "Intensive Care Unit", 48200],
        ["3140", "Medical-Surgical 2 East", 36750],
        ["3145", "Medical-Surgical 3 West", 29850],
        ["3160", "Labor and Delivery", 18300],
        ["3180", "Skilled Nursing", 22900],
    ];
    // Percent of a normal month, July to June.
    const season = [92, 95, 98, 101, 108, 121, 127, 118, 110, 103, 97, 94];
    // Percent of the year before, per quarter.
    const change = [112, 104, 87, 90];
    const share = { "6110": 940, "6115": 85, "6240": 100, "6245": 64, "6250": 6, "6310": 210, "4010": 2900 };

    const amounts = (account, fiscalYear, period, c) => {
        // April 2026 has only a few days of postings, May and June 2026 none.
        if (fiscalYear === 2026 && period > 10) return null;
        const q = (period - 1 - (period - 1) % 3) / 3;
        const level = fiscalYear === 2026 ? change[q] : 100;
        let dollars = Math.round(centers[c][2] * season[period - 1] * level * share[account.number] / 1000000);
        if (fiscalYear === 2026 && period === 10) dollars = Math.round(dollars * 0.17);
        const main = dollars * 100 + (period * 13177 + c * 97711 + fiscalYear * 5303) % 190000;
        const back = (period + c) % 4 === 0 ? Math.round(main * 0.06) : 0;
        return account.type === "revenue" ? [back, main] : [main, back];
    };

    return {
        searchAccounts({ query }) {
            const q = query.trim().toLowerCase();
            return { accounts: accounts.filter(a => a.number.indexOf(q) === 0 || a.name.toLowerCase().indexOf(q) >= 0) };
        },
        getAccountActivity({ accountNumber, fiscalYear, costCenter }) {
            const account = accounts.find(a => a.number === accountNumber);
            if (!account) throw new Error("Account not found: " + accountNumber);
            if (fiscalYear !== 2025 && fiscalYear !== 2026) throw new Error("Fiscal year not available: " + fiscalYear);
            const activity = [];
            for (let period = 1; period <= 12; period++) {
                const m = period <= 6 ? period + 6 : period - 6;
                const month = (period <= 6 ? fiscalYear - 1 : fiscalYear) + "-" + (m < 10 ? "0" : "") + m;
                for (let c = 0; c < centers.length; c++) {
                    if (costCenter && centers[c][0] !== costCenter) continue;
                    const sums = amounts(account, fiscalYear, period, c);
                    if (!sums) continue;
                    activity.push({
                        period, month, costCenter: centers[c][0], costCenterName: centers[c][1],
                        debit: sums[0] / 100, credit: sums[1] / 100,
                        closed: fiscalYear === 2025 || period <= 9,
                    });
                }
            }
            return { account, fiscalYear, activity };
        },
    };
}
