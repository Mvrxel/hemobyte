(now) => {
    const targets = {
        2025: [["Benelux", 1500000, 1550000, 1400000, 1700000], ["DACH", 2800000, 2900000, 2700000, 3100000], ["Nordics & UK", 1900000, 2000000, 1850000, 2200000], ["Southern Europe", 1100000, 1200000, 900000, 1300000]],
        2026: [["Benelux", 1600000, 1650000, 1500000, 1800000], ["DACH", 2900000, 3000000, 2850000, 3200000], ["Nordics & UK", 2100000, 2250000, 2150000, 2400000], ["Southern Europe", 1200000, 1250000, 950000, 1400000]],
    };
    const rates = {
        2025: [["EUR", 1], ["GBP", 1.18], ["SEK", 0.087], ["DKK", 0.134], ["NOK", 0.086]],
        2026: [["EUR", 1], ["GBP", 1.15], ["SEK", 0.09], ["DKK", 0.134], ["NOK", 0.085]],
    };
    const nordics = "Nordics & UK";
    // customer, country, team, entered, confirmed, status, currency, goods, freight
    const rows = [
        ["Aalborg Fjernvarme", "DK", nordics, "2026-06-11", "2026-06-15", "invoiced", "DKK", 612000, 8400],
        ["Clyde Water Services", "GB", nordics, "2026-06-18", "2026-06-24", "invoiced", "GBP", 74300, 1250],
        ["Malmö Hamn", "SE", nordics, "2026-06-25", "2026-07-02", "invoiced", "SEK", 1185000, 14500],
        ["Humber Pump Hire", "GB", nordics, "2026-06-29", "2026-07-01", "invoiced", "GBP", 58450, 980],
        ["Bergen Vann", "NO", nordics, "2026-07-02", "2026-07-06", "invoiced", "NOK", 1420000, 21000],
        ["Oulu Pulp Mill", "FI", nordics, "2026-07-03", "2026-07-07", "invoiced", "EUR", 163800, 3900],
        ["Tyneside Shipyard", "GB", nordics, "2026-07-06", "2026-07-08", "shipped", "GBP", 121600, 2100],
        ["Odense Kommune", "DK", nordics, "2026-07-08", "2026-07-13", "shipped", "DKK", 387500, 5200],
        ["Gotland Desalination", "SE", nordics, "2026-07-10", "2026-07-14", "cancelled", "SEK", 940000, 17800],
        ["Mersey Chemicals", "GB", nordics, "2026-07-14", "2026-07-15", "shipped", "GBP", 86250, 1400],
        ["Tampere Paper", "FI", nordics, "2026-07-16", "2026-07-20", "shipped", "EUR", 97400, 2650],
        ["Stavanger Offshore Supply", "NO", nordics, "2026-07-20", "2026-07-23", "shipped", "NOK", 2360000, 32500],
        ["Uppsala Vatten", "SE", nordics, "2026-07-21", "2026-07-27", "confirmed", "SEK", 1764000, 19200],
        ["Severn Flood Agency", "GB", nordics, "2026-07-24", "2026-07-28", "confirmed", "GBP", 204900, 3600],
        ["Esbjerg Havn", "DK", nordics, "2026-07-29", "2026-07-31", "confirmed", "DKK", 518000, 7100],
        ["Clyde Water Services", "GB", nordics, "2026-08-04", "2026-08-06", "confirmed", "GBP", 45700, 850],
        ["Turku Shipyard", "FI", nordics, "2026-08-06", "2026-08-11", "confirmed", "EUR", 188250, 4100],
        ["Trondheim Fishfarm Systems", "NO", nordics, "2026-08-11", "2026-08-14", "confirmed", "NOK", 845000, 15600],
        ["Humber Pump Hire", "GB", nordics, "2026-08-13", null, "cancelled", "GBP", 23800, 600],
        ["Göteborg Energi", "SE", nordics, "2026-08-18", "2026-08-21", "confirmed", "SEK", 652000, 9900],
        ["Anglian Drainage Board", "GB", nordics, "2026-08-20", "2026-08-25", "confirmed", "GBP", 67400, 1150],
        ["Aarhus Vand", "DK", nordics, "2026-08-24", null, "new", "DKK", 1240000, 16000],
        ["Tyneside Shipyard", "GB", nordics, "2026-08-26", null, "new", "GBP", 39900, 700],
        ["Stadtwerke Lingen", "DE", "DACH", "2026-07-07", "2026-07-09", "invoiced", "EUR", 143000, 2900],
        ["Wasserwerk Linz", "AT", "DACH", "2026-08-05", "2026-08-10", "confirmed", "EUR", 91500, 2200],
        ["Haven Terneuzen", "NL", "Benelux", "2026-07-13", "2026-07-14", "shipped", "EUR", 76800, 900],
        ["Brugge Waterzuivering", "BE", "Benelux", "2026-08-12", "2026-08-17", "confirmed", "EUR", 118400, 1500],
        ["Acquedotto Ligure", "IT", "Southern Europe", "2026-07-22", "2026-07-29", "confirmed", "EUR", 134600, 4700],
    ];
    const orders = rows.map((r, i) => ({
        id: "VO-" + (264010 + i * 13), customerName: r[0], country: r[1], team: r[2], enteredOn: r[3], confirmedOn: r[4], status: r[5],
        currency: r[6], goodsAmount: r[7], freightAmount: r[8], totalAmount: r[7] + r[8],
    }));
    const teams = targets[2026].map(t => t[0]);
    return {
        getSalesTargets({ year }) {
            if (!targets[year]) throw new Error("No targets for " + year);
            const list = [];
            targets[year].forEach(([team, ...amounts]) => amounts.forEach((targetEur, i) => list.push({ team, quarter: i + 1, targetEur })));
            return { year, targets: list };
        },
        listOrders({ team, enteredFrom, confirmedFrom }) {
            if (!teams.includes(team)) throw new Error("Unknown team: " + team);
            return {
                orders: orders
                    .filter(o => o.team === team
                        && (!enteredFrom || o.enteredOn >= enteredFrom.slice(0, 10))
                        && (!confirmedFrom || (o.confirmedOn !== null && o.confirmedOn >= confirmedFrom.slice(0, 10))))
                    .map(o => ({ ...o })),
            };
        },
        getPlanningRates({ year }) {
            if (!rates[year]) throw new Error("No planning rates for " + year);
            return { year, rates: rates[year].map(([currency, eurPerUnit]) => ({ currency, eurPerUnit })) };
        },
    };
}
