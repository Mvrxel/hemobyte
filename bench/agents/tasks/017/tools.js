(now) => {
    const jobs = [
        { id: "W-20377", title: "Hydrant repair Quarry Rise", status: "done", startsAt: "2026-01-14T10:00:00Z", endsAt: "2026-01-14T12:00:00Z", zoneIds: ["TH-04"], crewLead: "Neil Ashworth", contractor: null },
        { id: "W-20418", title: "Valve replacement Thornhill Road", status: "confirmed", startsAt: "2026-02-18T09:00:00Z", endsAt: "2026-02-18T15:30:00Z", zoneIds: ["TH-03", "TH-04"], crewLead: "Neil Ashworth", contractor: "Pennine Pipeworks Ltd" },
        { id: "W-20431", title: "Mains flushing Beck Side", status: "draft", startsAt: "2026-03-04T09:00:00Z", endsAt: "2026-03-04T13:00:00Z", zoneIds: ["TH-01"], crewLead: "Sadia Rehman", contractor: null },
    ];

    const streets = [
        ["TH-01", "Beck Side", "HX4 8AB", 20],
        ["TH-02", "Station Approach", "HX4 8BE", 24],
        ["TH-03", "Thornhill Road", "HX4 8DL", 34],
        ["TH-03", "Mill Lane", "HX4 8DN", 22],
        ["TH-04", "Chapel Street", "HX4 8EQ", 18],
        ["TH-04", "Quarry Rise", "HX4 8ES", 20],
        ["TH-05", "Moor End Road", "HX4 8GA", 30],
    ];
    const firstNames = ["Margaret", "David", "Shazia", "Peter", "Joan", "Imran", "Susan", "Keith", "Agnieszka", "Brian", "Dorothy", "Callum", "Yasmin", "Trevor", "Helen", "Mohammed", "Pauline", "Stuart", "Bethany", "Raymond"];
    const lastNames = ["Greenwood", "Sutcliffe", "Hussain", "Barraclough", "Crossley", "Nowak", "Holroyd", "Ackroyd", "Akhtar", "Shaw", "Midgley", "Farrar", "Whiteley", "Mahmood", "Horsfall", "Dyson", "Lumb", "Priestley", "Stansfield", "Rashid", "Naylor", "Bairstow", "Ogden"];
    const accountId = n => "AC-" + (31000 + n);

    const supplyPoints = [];
    const accounts = [];
    let n = 0;
    for (const [zoneId, street, postcode, count] of streets) {
        for (let house = 1; house <= count; house++) {
            n++;
            const cutOff = n === 74 || n === 127;
            const empty = n % 17 === 0 || cutOff;
            supplyPoints.push({
                id: "SP-" + (70400 + n),
                zoneId,
                address: house + " " + street,
                postcode,
                type: n % 13 === 0 ? "business" : "household",
                status: cutOff ? "disconnected" : "connected",
                accountId: empty ? null : accountId(n === 111 ? 58 : n),
            });
            if (!empty && n !== 111) {
                const first = firstNames[n % 20];
                const last = lastNames[(n * 7) % 23];
                accounts.push({
                    id: accountId(n),
                    name: first + " " + last,
                    phone: n % 11 === 0 ? null : "07700 900" + (100 + n * 5),
                    email: n % 4 === 3 ? null : (first + "." + last).toLowerCase() + "@mail.example",
                    paperlessBilling: n % 3 === 0,
                });
            }
        }
    }

    const entries = [
        [7, "over_75", null, "2021-05-11", "active"],
        [16, "medical_condition", "Kidney disease", "2024-09-02", "active"],
        [29, "mobility", "Uses a wheelchair", "2023-02-20", "active"],
        [38, "infant_under_1", "Born November 2025", "2025-11-28", "active"],
        [48, "medical_equipment", "Home dialysis, three times a week", "2022-08-15", "active"],
        [58, "over_75", "Lives alone", "2019-10-03", "active"],
        [63, "infant_under_1", "Twins, born August 2025", "2025-09-09", "active"],
        [71, "mobility", "Cannot carry water, second floor", "2024-01-17", "active"],
        [77, "infant_under_1", "Born December 2024", "2025-01-06", "lapsed"],
        [88, "medical_condition", "Stoma, needs running water at all times", "2025-04-22", "active"],
        [97, "over_75", null, "2020-12-01", "active"],
        [105, "medical_equipment", "Home dialysis, every night", "2025-10-13", "active"],
        [109, "medical_condition", "After an operation, until the end of 2025", "2025-08-19", "lapsed"],
        [114, "infant_under_1", "Born October 2025", "2025-10-30", "active"],
        [121, "over_75", "Hard of hearing, prefers email", "2018-03-27", "active"],
        [133, "mobility", null, "2023-07-05", "active"],
        [142, "medical_equipment", "Home dialysis, three times a week", "2024-06-11", "active"],
        [150, "over_75", null, "2022-02-14", "active"],
        [161, "mobility", "Broken hip, until spring 2025", "2024-12-10", "lapsed"],
    ].map(([k, reason, detail, registeredOn, status]) => ({ accountId: accountId(k), reason, detail, registeredOn, status }));

    const contacts = [
        [97, "web_form", "2026-02-16T18:22:00Z", "W-20418", "Got the letter about Wednesday, asks if bottled water will be delivered."],
        [124, "web_form", "2026-02-16T09:47:00Z", "W-20418", "Wants to know if the water will be back by 3 pm."],
        [88, "phone", "2026-02-13T14:10:00Z", null, "Gave a meter reading."],
        [48, "phone", "2026-02-12T10:31:00Z", "W-20418", "On dialysis on Wednesdays, asked for a tank. Promised a call back."],
        [60, "phone", "2026-02-11T15:55:00Z", "W-20418", "Asked if the road will be closed as well."],
        [142, "email", "2026-02-05T08:15:00Z", null, "Change of bank details."],
        [63, "web_form", "2026-01-29T20:40:00Z", null, "Question about a high bill."],
        [121, "email", "2026-01-13T11:02:00Z", "W-20377", "Asked how long the hydrant repair takes."],
        [109, "phone", "2026-01-12T09:20:00Z", "W-20377", "Asked for the times of the shut-off."],
    ].map(([k, channel, receivedAt, jobId, summary], i) => ({ id: "CT-" + (90871 - i * 13), accountId: accountId(k), channel, receivedAt, jobId, summary }));

    return {
        getWorksJob({ jobId }) {
            const job = jobs.find(j => j.id === jobId);
            if (!job) throw new Error("No works job " + jobId);
            return job;
        },
        listSupplyPoints({ zoneId, page = 1 }) {
            const found = supplyPoints.filter(s => s.zoneId === zoneId);
            if (found.length === 0) throw new Error("Unknown zone " + zoneId);
            return { supplyPoints: found.slice((page - 1) * 50, page * 50), nextPage: page * 50 < found.length ? page + 1 : null };
        },
        getPriorityRegister() {
            return { entries };
        },
        getAccounts({ accountIds }) {
            if (accountIds.length > 20) throw new Error("At most 20 accounts per request");
            return {
                accounts: accountIds.map(id => {
                    const account = accounts.find(a => a.id === id);
                    if (!account) throw new Error("Unknown account " + id);
                    return account;
                }),
            };
        },
        listCustomerContacts({ accountId, jobId }) {
            return { contacts: contacts.filter(c => (!accountId || c.accountId === accountId) && (!jobId || c.jobId === jobId)) };
        },
    };
}
