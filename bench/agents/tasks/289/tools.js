(now) => {
    const people = {
        E2107: ["Maria Lindqvist", "Head of Facilities", "maria.lindqvist@vastmark.example"],
        E2119: ["Jonas Ekman", "Deputy Head of Facilities", "jonas.ekman@vastmark.example"],
        E1034: ["Tomasz Wieczorek", "Director of Operations", "tomasz.wieczorek@vastmark.example"],
        E1002: ["Ingrid Solheim", "Chief Financial Officer", "ingrid.solheim@vastmark.example"],
        E1188: ["Petra Hallgren", "Controller", "petra.hallgren@vastmark.example"],
        E2260: ["Elin Hagberg", "Team Lead Cleaning", "elin.hagberg@vastmark.example"],
        E1240: ["Karl Bergström", "Head of Procurement", "karl.bergstrom@vastmark.example"],
        E3015: ["Amina Yusuf", "Head of Medical Technology", "amina.yusuf@vastmark.example"],
        E3022: ["Oskar Nyberg", "Team Lead Imaging", "oskar.nyberg@vastmark.example"],
        E3310: ["Lena Forsman", "Head of Catering", "lena.forsman@vastmark.example"],
    };
    const centers = { "4410": "Facilities and Buildings", "4520": "Medical Technology", "4630": "Catering" };
    // cost center, employee, limit, valid from, valid to
    const rights = [
        ["4410", "E2260", 50000, "2025-02-01", null],
        ["4410", "E2119", 500000, "2024-09-01", null],
        ["4410", "E2107", 1000000, "2021-01-01", null],
        ["4410", "E1188", 1000000, "2026-03-01", "2026-08-31"],
        ["4410", "E1240", 1500000, "2026-11-01", null],
        ["4410", "E1034", 2500000, "2022-05-01", null],
        ["4410", "E1002", null, "2020-01-01", null],
        ["4520", "E3022", 200000, "2023-01-01", null],
        ["4520", "E3015", 1500000, "2022-01-01", null],
        ["4520", "E1002", null, "2020-01-01", null],
        ["4630", "E3310", 300000, "2023-06-01", null],
        ["4630", "E1034", 2500000, "2022-05-01", null],
        ["4630", "E1002", null, "2020-01-01", null],
    ];
    const absences = [
        ["E3022", "parental_leave", "2026-04-13", "2026-10-30"],
        ["E1188", "vacation", "2026-07-06", "2026-07-31"],
        ["E1034", "vacation", "2026-07-13", "2026-08-07"],
        ["E3310", "sick_leave", "2026-09-28", "2026-10-01"],
        ["E1034", "training", "2026-09-30", "2026-10-02"],
        ["E1002", "vacation", "2026-10-02", "2026-10-09"],
        ["E2107", "vacation", "2026-10-05", "2026-10-09"],
        ["E3015", "training", "2026-10-07", "2026-10-07"],
        ["E2260", "vacation", "2026-10-26", "2026-10-30"],
        ["E1034", "vacation", "2026-10-29", "2026-10-30"],
        ["E1240", "vacation", "2026-12-21", "2027-01-05"],
    ].map((a, i) => ({ id: "abs_" + (6120 + i * 9), employeeId: a[0], employeeName: people[a[0]][0], type: a[1], from: a[2], to: a[3] }));

    return {
        listApprovers({ costCenter }) {
            if (!centers[costCenter]) throw new Error("Unknown cost center: " + costCenter);
            return {
                costCenter,
                costCenterName: centers[costCenter],
                approvers: rights.filter(r => r[0] === costCenter).map(r => ({
                    employeeId: r[1], name: people[r[1]][0], title: people[r[1]][1], email: people[r[1]][2],
                    costCenter: r[0], maxOrderAmount: r[2], validFrom: r[3], validTo: r[4],
                })),
            };
        },
        listAbsences({ from, to }) {
            if (!from || !to || from > to) throw new Error("Invalid period");
            return { absences: absences.filter(a => a.from <= to && a.to >= from) };
        },
    };
}
