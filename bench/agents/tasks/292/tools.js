(now) => {
    const former = [
        ["E-1018", "Graham Tilley", "Engineering", "Southampton", "2026-02-27"],
        ["E-1043", "Monique Laurent", "Quality", "Reading", "2026-08-14"],
        ["E-1067", "Dennis Oakes", "Warehouse", "Portsmouth", "2026-10-30"],
        ["E-1092", "Shreya Kulkarni", "Research", "Reading", "2026-04-30"],
        ["E-1110", "Barry Womack", "Maintenance", "Southampton", "2026-08-31"],
        ["E-1135", "Lena Fischer", "Research", "Reading", "2026-09-30"],
        ["E-1151", "Craig Donovan", "Warehouse", "Portsmouth", "2026-01-16"],
        ["E-1174", "Abigail Frost", "Finance", "Southampton", "2026-07-31"],
        ["E-1188", "Nikhil Bose", "Engineering", "Southampton", "2026-09-11"],
        ["E-1206", "Teresa Molloy", "Human Resources", "Southampton", "2026-10-16"],
        ["E-1229", "Jerome Baptiste", "Warehouse", "Portsmouth", "2026-03-20"],
        ["E-1247", "Wendy Castle", "Quality", "Reading", "2026-06-30"],
        ["E-1263", "Pavel Dvorak", "Engineering", "Southampton", "2026-08-07"],
        ["E-1280", "Rosalind Kerr", "Research", "Reading", "2026-10-31"],
        ["E-1302", "Anthony Bright", "Finance", "Southampton", "2026-05-29"],
        ["E-1319", "Yetunde Bello", "Warehouse", "Portsmouth", "2026-09-04"],
        ["E-1336", "Scott Harkness", "Maintenance", "Portsmouth", "2026-08-21"],
        ["E-1354", "Mei Tanaka", "Research", "Reading", "2026-07-17"],
        ["E-1371", "Philippa Dean", "Legal", "Southampton", "2026-09-25"],
        ["E-1390", "Luca Ferrante", "Engineering", "Southampton", "2026-06-12"],
        ["E-1408", "Karim Nasser", "Warehouse", "Portsmouth", "2026-10-09"],
        ["E-1425", "Jill Ashworth", "Human Resources", "Southampton", "2026-04-02"],
        ["E-1443", "Marcus Teale", "Maintenance", "Reading", "2026-08-28"],
        ["E-1460", "Olga Sorokina", "Research", "Reading", "2026-09-18"],
        ["E-1478", "Ben Rushworth", "Warehouse", "Portsmouth", "2026-02-13"],
        ["E-1496", "Francesca Neri", "Finance", "Southampton", "2026-10-23"],
        ["E-1513", "Dylan Price", "Engineering", "Southampton", "2026-07-03"],
        ["E-1530", "Harriet Vane", "Quality", "Reading", "2026-11-02"],
    ];
    const firstNames = ["Adam", "Carol", "Stephen", "Nadia", "George", "Paula", "Hamish", "Ruby", "Victor", "Joanne", "Elliot"];
    const lastNames = ["Barnes", "Cole", "Dyer", "Eastwood", "Finch", "Goddard", "Hale", "Ingram", "Joyce"];
    const departments = ["Engineering", "Warehouse", "Research", "Quality", "Finance", "Maintenance"];
    const sites = ["Southampton", "Portsmouth", "Reading"];
    const employees = former.map(([id, fullName, department, site, lastDay]) => ({ id, fullName, department, site, status: "left", lastDay }));
    const badges = [];
    const badge = (id, employeeId, kind, status, issuedOn, lastUsedAt) => badges.push({ id, employeeId, kind, status, issuedOn, lastUsedAt });
    for (let i = 0; i < 90; i++) {
        const id = "E-" + (1021 + i * 6);
        if (former.some(f => f[0] === id)) continue;
        employees.push({
            id,
            fullName: firstNames[i % 11] + " " + lastNames[(i * 2) % 9],
            department: departments[i % 6],
            site: sites[i % 3],
            status: "active",
            lastDay: i % 37 === 20 ? "2026-11-30" : null,
        });
        badge("B-" + (52000 + i * 3), id, "door", "active", "2024-0" + (1 + i % 9) + "-15", "2026-11-02T0" + (6 + i % 4) + ":" + (10 + i % 50) + ":00Z");
    }
    employees.sort((a, b) => a.id < b.id ? -1 : 1);
    // People who left from August to October
    badge("B-40117", "E-1043", "door", "active", "2021-03-01", "2026-08-13T16:42:00Z");
    badge("B-40980", "E-1043", "lab", "active", "2022-06-20", "2026-08-11T10:05:00Z");
    badge("B-41222", "E-1067", "door", "active", "2019-11-04", "2026-10-29T14:01:00Z");
    badge("B-38854", "E-1110", "door", "lost", "2018-02-12", "2025-12-03T07:31:00Z");
    badge("B-43307", "E-1110", "door", "active", "2025-12-05", "2026-09-17T19:48:00Z");
    badge("B-41968", "E-1135", "door", "returned", "2023-01-09", "2026-09-29T15:20:00Z");
    badge("B-42015", "E-1135", "lab", "returned", "2023-01-16", "2026-09-25T09:12:00Z");
    badge("B-40533", "E-1188", "door", "blocked", "2020-08-03", "2026-09-10T16:55:00Z");
    badge("B-40534", "E-1188", "parking", "active", "2020-08-03", "2026-09-10T17:02:00Z");
    badge("B-42761", "E-1206", "door", "active", "2024-05-13", "2026-10-15T15:36:00Z");
    badge("B-39476", "E-1263", "door", "blocked", "2017-10-02", "2026-08-06T14:10:00Z");
    badge("B-42390", "E-1280", "door", "active", "2023-09-18", "2026-10-29T17:25:00Z");
    badge("B-42391", "E-1280", "lab", "active", "2023-09-18", null);
    badge("B-41750", "E-1319", "door", "active", "2022-04-25", "2026-09-03T21:58:00Z");
    badge("B-41093", "E-1336", "door", "returned", "2021-07-12", "2026-08-20T12:44:00Z");
    badge("B-39902", "E-1371", "door", "active", "2019-01-21", "2026-09-24T17:11:00Z");
    badge("B-90026", "E-1371", "parking", "active", "2019-02-04", "2026-10-12T08:19:00Z");
    badge("B-43120", "E-1408", "door", "active", "2025-06-16", "2026-10-08T20:03:00Z");
    badge("B-42644", "E-1443", "door", "blocked", "2024-02-26", "2026-08-27T13:29:00Z");
    badge("B-41381", "E-1460", "door", "active", "2021-10-11", "2026-09-17T16:07:00Z");
    badge("B-42902", "E-1496", "door", "returned", "2024-09-02", "2026-10-22T16:30:00Z");
    // Everyone else who left
    for (let i = 0; i < former.length; i++) {
        const [id, , , , lastDay] = former[i];
        if (lastDay < "2026-08-01") badge("B-" + (36010 + i * 41), id, "door", i % 3 ? "returned" : "blocked", "2020-02-03", lastDay.slice(0, 8) + "02T08:15:00Z");
        if (lastDay > "2026-10-31") badge("B-42188", id, "door", "active", "2023-04-17", "2026-11-02T16:38:00Z");
    }
    let calls = 0;
    return {
        listEmployees({ status, page = 1 }) {
            const found = employees.filter(e => !status || e.status === status);
            return { employees: found.slice((page - 1) * 25, page * 25), nextPage: page * 25 < found.length ? page + 1 : null };
        },
        listBadges({ employeeId }) {
            if (!employees.some(e => e.id === employeeId)) throw new Error("Employee not found: " + employeeId);
            return { badges: badges.filter(b => b.employeeId === employeeId).map(b => ({ ...b })) };
        },
        blockBadge({ badgeId, reason }) {
            calls++;
            if (calls % 4 === 2) throw new Error("Service busy, please try again");
            const found = badges.find(b => b.id === badgeId);
            if (!found) throw new Error("Badge not found: " + badgeId);
            if (!reason) throw new Error("reason is required");
            if (badgeId.slice(0, 4) === "B-90") throw new Error("Badge " + badgeId + " belongs to the landlord (Harbour Estates) and can only be blocked by them");
            if (found.status !== "active") throw new Error("Badge " + badgeId + " is not active");
            found.status = "blocked";
            return { ...found };
        },
    };
}
