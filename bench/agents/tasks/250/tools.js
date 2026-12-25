(now) => {
    const members = [
        { id: "u_jonas", name: "Jonas" },
        { id: "u_mira", name: "Mira" },
        { id: "u_lena", name: "Lena" },
        { id: "u_emre", name: "Emre" },
    ];
    const all = members.map(m => m.id);
    const groups = [
        { id: "grp_flat", name: "Flat Kastanienallee", members: [members[1], members[2]], createdOn: "2025-10-01", archived: false },
        { id: "grp_inter", name: "Interrail 2026", members, createdOn: "2026-05-28", archived: false },
        { id: "grp_bday", name: "Present for Paul", members: [members[0], members[1], members[3]], createdOn: "2026-02-11", archived: true },
    ];

    const rows = {
        grp_inter: [
            ["2026-05-29", "Interrail passes x4", "transport", 1132, "EUR", "jonas", true],
            ["2026-06-14", "Hostel Prague, 3 nights", "accommodation", 9480, "CZK", "mira", true],
            ["2026-06-14", "Apartment Budapest, 4 nights", "accommodation", 148000, "HUF", "mira", true],
            ["2026-06-21", "Hostel Kraków, 4 nights", "accommodation", 1760, "PLN", "lena", true],
            ["2026-06-21", "Hostel Gdańsk, 3 nights", "accommodation", 1590, "PLN", "lena", true],
            ["2026-07-19", "Seat reservations", "transport", 74.8, "EUR", "jonas", true],
            ["2026-08-03", "Snacks for the train", "food", 23.45, "EUR", "emre", false],
            ["2026-08-03", "Tram tickets, 72 hours", "transport", 1400, "CZK", "emre", false],
            ["2026-08-03", "Dinner in Žižkov", "food", 1685, "CZK", "lena", true],
            ["2026-08-04", "Breakfast", "food", 612, "CZK", "jonas", false],
            ["2026-08-04", "Castle tickets", "activities", 1800, "CZK", "mira", true],
            ["2026-08-04", "Beer garden Letná", "food", 940, "CZK", "emre", false],
            ["2026-08-05", "Rowing boats", "activities", 880, "CZK", "lena", false],
            ["2026-08-05", "Supermarket", "food", 743, "CZK", "mira", true],
            ["2026-08-05", "Jazz club", "activities", 1600, "CZK", "jonas", true],
            ["2026-08-06", "Lunch on the train", "food", 38.6, "EUR", "jonas", false],
            ["2026-08-06", "Travel cards Budapest", "transport", 23000, "HUF", "emre", true],
            ["2026-08-07", "Széchenyi baths", "activities", 51200, "HUF", "lena", true],
            ["2026-08-07", "Lángos and drinks", "food", 17400, "HUF", "mira", false],
            ["2026-08-08", "Market hall groceries", "food", 14850, "HUF", "jonas", false],
            ["2026-08-08", "Ruin bar", "food", 26300, "HUF", "emre", true],
            ["2026-08-09", "Boat on the Danube", "activities", 32000, "HUF", "mira", true],
            ["2026-08-09", "Pharmacy, sunburn", "other", 5890, "HUF", "lena", true],
            ["2026-08-09", "Goulash place", "food", 31200, "HUF", "lena", true],
            ["2026-08-10", "Night train supplement", "transport", 116, "EUR", "mira", true],
            ["2026-08-11", "Pierogi", "food", 168, "PLN", "emre", false],
            ["2026-08-11", "Lockers at the station", "other", 48, "PLN", "jonas", false],
            ["2026-08-11", "Emre pays Jonas back", null, 283, "EUR", "emre", false, "jonas"],
            ["2026-08-12", "Wieliczka salt mine", "activities", 556, "PLN", "lena", true],
            ["2026-08-12", "Minibus to Wieliczka", "transport", 64, "PLN", "lena", false],
            ["2026-08-13", "Laundry", "other", 72, "PLN", "mira", false],
            ["2026-08-13", "Dinner in Kazimierz", "food", 394, "PLN", "jonas", true],
            ["2026-08-14", "Rail replacement taxi", "transport", 130, "PLN", "emre", true],
            ["2026-08-15", "Bikes to the beach", "activities", 240, "PLN", "mira", true],
            ["2026-08-15", "Fish at the pier", "food", 312, "PLN", "lena", true],
            ["2026-08-16", "Refund, broken bike", "activities", -60, "PLN", "mira", false],
            ["2026-08-16", "Milk bar and ice cream", "food", 146, "PLN", "emre", false],
            ["2026-08-17", "Breakfast and sandwiches", "food", 118, "PLN", "jonas", false],
            ["2026-08-20", "Lena pays Mira back", null, 95.5, "EUR", "lena", false, "mira"],
        ],
        grp_flat: [
            ["2026-07-01", "Internet July", "other", 34.99, "EUR", "lena", true],
            ["2026-08-01", "Internet August", "other", 34.99, "EUR", "lena", true],
            ["2026-08-24", "Cleaning stuff", "other", 17.3, "EUR", "mira", false],
        ],
        grp_bday: [
            ["2026-02-13", "Record player", "other", 129, "EUR", "jonas", true],
            ["2026-02-20", "Mira pays Jonas back", null, 43, "EUR", "mira", false, "jonas"],
        ],
    };

    const monthLength = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    const two = n => (n < 10 ? "0" : "") + n;
    const days = [];
    monthLength.forEach((length, m) => {
        for (let day = 1; day <= length; day++) days.push("2026-" + two(m + 1) + "-" + two(day));
    });
    const round = (value, digits) => Number(value.toFixed(digits));

    return {
        listGroups() {
            return { groups };
        },
        listEntries({ groupId }) {
            const group = groups.filter(g => g.id === groupId)[0];
            if (!group) throw new Error("No group with id " + groupId);
            return {
                entries: rows[groupId].map((r, i) => ({
                    id: groupId.slice(4) + "_" + (i + 1),
                    type: r[2] === null ? "settlement" : "expense",
                    description: r[1],
                    category: r[2],
                    amount: r[3],
                    currency: r[4],
                    paidBy: "u_" + r[5],
                    sharedBy: r[7] ? ["u_" + r[7]] : group.members.map(m => m.id),
                    date: r[0],
                    hasReceipt: r[6],
                })),
            };
        },
        getEuroRates({ date }) {
            let i = days.indexOf(date);
            if (i === -1 || date > "2026-08-29") throw new Error("No rates for " + date);
            // 1 January 2026 is a Thursday; 0 is Monday
            const weekday = (i + 3) % 7;
            if (weekday > 4) i -= weekday - 4;
            return {
                rateDate: days[i],
                rates: {
                    CZK: round(24.31 + (i * 7 % 23) * 0.017, 3),
                    HUF: round(383.4 + (i * 5 % 19) * 0.65, 2),
                    PLN: round(4.232 + (i * 3 % 17) * 0.0041, 4),
                    GBP: round(0.861 + (i * 4 % 13) * 0.0012, 4),
                    USD: round(1.148 + (i * 6 % 11) * 0.0031, 4),
                },
            };
        },
    };
}
