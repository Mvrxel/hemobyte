(now) => {
    const lastYear = { from: "2025-04-01", to: "2026-03-31" };
    const thisYear = { from: "2026-04-01", to: "2027-03-31" };
    const older = { from: "2024-04-01", to: "2025-03-31" };
    const oldest = { from: "2023-04-01", to: "2024-03-31" };
    const members = [
        ["HV-0118", "Peter Lomas", "peter.lomas@example.com", "adult", "2014-05-02", [oldest, older, lastYear, thisYear]],
        ["HV-0131", "Sandra Whitfield", "whitfields@example.net", "family", "2015-04-11", [oldest, older, lastYear, thisYear]],
        ["HV-0164", "Neil Barraclough", "neil.barraclough@example.com", "adult", "2016-06-20", [oldest]],
        ["HV-0177", "Jenny Ashdown", "jenny.ashdown@example.org", "adult", "2017-03-30", [oldest, older, lastYear, { from: "2026-04-19", to: "2027-03-31" }]],
        ["HV-0203", "Malcolm Reeve", "malcolm.reeve@example.com", "social", "2018-09-14", [oldest, older, lastYear, thisYear]],
        ["HV-0226", "Colin Thwaite", "colin.thwaite@example.com", "adult", "2019-04-06", [oldest, older, lastYear]],
        ["HV-0240", "Farah Siddiqui", "farah.siddiqui@example.com", "adult", "2019-07-22", [oldest, older, lastYear, thisYear]],
        ["HV-0258", "Bronwen Ellis", null, "social", "2020-08-03", [oldest, older, lastYear, thisYear]],
        ["HV-0271", "Gordon Tait", "gordon.tait@example.net", "adult", "2021-04-17", [oldest, older]],
        ["HV-0286", "Lucy Pemberton", "lucy.pemberton@example.com", "adult", "2021-06-01", [oldest, older, lastYear, thisYear]],
        ["HV-0299", "Hamish Orr", "hamish.orr@example.com", "adult", "2022-04-09", [oldest, older, lastYear, { from: "2026-04-08", to: "2027-03-31" }]],
        ["HV-0305", "Mei Tan", "mei.tan@example.org", "adult", "2022-05-15", [oldest, older, lastYear, thisYear]],
        ["HV-0318", "The Akintola family", "akintola.home@example.com", "family", "2022-09-10", [oldest, older, lastYear, thisYear]],
        ["HV-0327", "Oscar Lind", "oscar.lind@example.com", "junior", "2023-04-22", [oldest, older, lastYear, thisYear]],
        ["HV-0340", "Diane Prowse", "diane.prowse@example.net", "adult", "2023-06-18", [{ from: "2023-06-18", to: "2024-03-31" }, older, lastYear, thisYear]],
        ["HV-0352", "Ivy Marchbank", "marchbank.ivy@example.com", "junior", "2024-04-13", [older, lastYear, thisYear]],
        ["HV-0366", "Stuart Kemble", "stuart.kemble@example.com", "adult", "2024-05-25", [{ from: "2024-05-25", to: "2025-03-31" }, lastYear, thisYear]],
        ["HV-0379", "Rosa Iglesias", "rosa.iglesias@example.com", "adult", "2025-04-05", [lastYear, thisYear]],
        ["HV-0384", "Will Garside", "will.garside@example.org", "social", "2025-07-12", [{ from: "2025-07-12", to: "2026-03-31" }]],
        ["HV-0397", "Annabel Fry", "annabel.fry@example.com", "adult", "2026-04-02", [{ from: "2026-04-02", to: "2027-03-31" }]],
        ["HV-0401", "Kwame Boateng", "kwame.boateng@example.com", "adult", "2026-04-11", [{ from: "2026-04-11", to: "2027-03-31" }]],
    ].map(m => ({ membershipNumber: m[0], name: m[1], email: m[2], type: m[3], joinedOn: m[4], paidPeriods: m[5] }));

    const goods = {
        balls: ["Tennis balls, tube of 4", 7],
        grip: ["Overgrip, 3 pack", 8],
        string: ["Racket restring", 22],
        polo: ["Club polo shirt", 28],
        hoodie: ["Club hoodie", 38],
        racket: ["Racket, Aero 100", 124],
        junior: ["Junior racket, 25 inch", 36],
        socks: ["Socks, 2 pairs", 12],
        cap: ["Club cap", 16],
        bag: ["Kit bag", 46],
        bottle: ["Water bottle", 10],
        old: ["Club polo shirt, old logo", 20],
    };
    const M = "Member 15%", J = "Junior 25%", E = "End of line";
    const percent = { "Member 15%": 15, "Junior 25%": 25, "End of line": 50 };
    // time, items, discount, customer, paid with
    const rows = [
        ["2026-03-28T10:14:00", [["balls", 2]], M, ["Colin Thwaite", "colin.thwaite@example.com"], "card"],
        ["2026-03-29T11:50:00", [["cap", 1]], null, null, "cash"],
        ["2026-04-01T17:35:00", [["grip", 1], ["balls", 1]], M, ["Mei Tan", "mei.tan@example.org"], "card"],
        ["2026-04-02T18:20:00", [["polo", 1], ["socks", 1]], M, ["Annabel Fry", "annabel.fry@example.com"], "card"],
        ["2026-04-03T10:05:00", [["balls", 3]], null, null, "cash"],
        ["2026-04-04T09:48:00", [["racket", 1]], M, ["Colin Thwaite", "colin.thwaite@example.com"], "card"],
        ["2026-04-04T10:32:00", [["string", 1]], M, ["Peter Lomas", "Peter.Lomas@Example.com"], "card"],
        ["2026-04-04T11:15:00", [["junior", 1], ["cap", 1]], J, ["Ivy Marchbank", "marchbank.ivy@example.com"], "card"],
        ["2026-04-06T14:02:00", [["old", 2]], E, null, "card"],
        ["2026-04-08T18:10:00", [["string", 1], ["grip", 1]], M, ["Hamish Orr", "hamish.orr@example.com"], "card"],
        ["2026-04-09T17:44:00", [["bottle", 1]], null, null, "cash"],
        ["2026-04-11T09:30:00", [["hoodie", 1], ["balls", 1]], M, ["Jenny Ashdown", "jenny.ashdown@example.org"], "card"],
        ["2026-04-11T10:21:00", [["bag", 1]], M, ["Kwame Boateng", "kwame.boateng@example.com"], "card"],
        ["2026-04-11T10:40:00", [["balls", 1]], M, ["Tom Whitfield", "whitfields@example.net"], "cash"],
        ["2026-04-11T12:05:00", [["socks", 2]], null, ["Will Garside", "will.garside@example.org"], "card"],
        ["2026-04-12T11:11:00", [["string", 1]], M, ["Farah Siddiqui", "farah.siddiqui@example.com"], "card"],
        ["2026-04-14T18:33:00", [["old", 1]], E, ["Gordon Tait", "gordon.tait@example.net"], "cash"],
        ["2026-04-15T17:20:00", [["grip", 2]], M, ["Stuart Kemble", "stuart.kemble@example.com"], "card"],
        ["2026-04-16T18:52:00", [["polo", 1]], M, ["Lucy Pemberton", "lucy.pemberton@example.com"], "card"],
        ["2026-04-18T09:55:00", [["string", 1], ["grip", 1], ["balls", 1]], M, ["Neil Barraclough", "neil.barraclough@example.com"], "card"],
        ["2026-04-18T10:18:00", [["cap", 2]], null, null, "cash"],
        ["2026-04-18T11:07:00", [["racket", 1], ["bag", 1]], M, ["Rosa Iglesias", "rosa.iglesias@example.com"], "card"],
        ["2026-04-19T10:44:00", [["junior", 1]], J, ["Oscar Lind", "oscar.lind@example.com"], "card"],
        ["2026-04-21T17:58:00", [["balls", 4]], M, ["Diane Prowse", "diane.prowse@example.net"], "card"],
        ["2026-04-22T18:26:00", [["bag", 1], ["bottle", 1]], M, ["Rita Osei", "rita.osei@example.com"], "card"],
        ["2026-04-23T18:05:00", [["balls", 1]], null, null, "cash"],
        ["2026-04-25T09:41:00", [["string", 1]], M, ["Jenny Ashdown", "jenny.ashdown@example.org"], "card"],
        ["2026-04-25T10:36:00", [["polo", 2], ["cap", 2]], M, ["Femi Akintola", "akintola.home@example.com"], "card"],
        ["2026-04-25T11:58:00", [["hoodie", 1]], null, null, "card"],
        ["2026-04-26T10:09:00", [["string", 1], ["balls", 2]], M, ["Colin Thwaite", "colin.thwaite@example.com"], "card"],
        ["2026-04-28T18:47:00", [["cap", 1]], M, ["Malcolm Reeve", "malcolm.reeve@example.com"], "cash"],
        ["2026-04-30T18:15:00", [["polo", 1]], M, ["Will Garside", "will.garside@example.org"], "card"],
        ["2026-05-02T10:02:00", [["balls", 2]], M, ["Mei Tan", "mei.tan@example.org"], "card"],
        ["2026-05-02T10:50:00", [["socks", 1]], M, ["Colin Thwaite", "colin.thwaite@example.com"], "card"],
    ];
    const sales = rows.map((r, i) => {
        const items = r[1].map(([key, quantity]) => ({ name: goods[key][0], quantity, unitPrice: goods[key][1] }));
        const full = items.reduce((sum, it) => sum + it.quantity * it.unitPrice, 0);
        const off = r[2] ? Math.round(full * percent[r[2]]) / 100 : 0;
        return {
            id: "S-" + (20418 + i * 3),
            soldAt: r[0],
            items,
            discount: r[2] ? { name: r[2], amount: off } : null,
            total: Math.round((full - off) * 100) / 100,
            paidWith: r[4],
            customer: r[3] ? { name: r[3][0], email: r[3][1] } : null,
        };
    });

    return {
        listSales({ from, to, cursor }) {
            const found = sales.filter(s => s.soldAt.slice(0, 10) >= from && s.soldAt.slice(0, 10) <= to);
            const start = cursor ? found.findIndex(s => s.id === cursor) : 0;
            if (start < 0) throw new Error("Unknown cursor: " + cursor);
            return { sales: found.slice(start, start + 20), nextCursor: start + 20 < found.length ? found[start + 20].id : null };
        },
        listMembers() {
            return { members };
        },
    };
}
