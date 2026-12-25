(now) => {
    const items = [
        { id: "ci-20417", name: "payroll-db", description: "Payroll database cluster, two nodes", class: "database_cluster", environment: "production", businessArea: "hr-finance", supportGroup: "Database Operations" },
        { id: "ci-20418", name: "payroll-db-test", description: "Payroll database cluster, test copy", class: "database_cluster", environment: "test", businessArea: "hr-finance", supportGroup: "Database Operations" },
        { id: "ci-20431", name: "payroll-app-01", description: "Payroll application server", class: "server", environment: "production", businessArea: "hr-finance", supportGroup: "HR Applications" },
        { id: "ci-20432", name: "payroll-app-02", description: "Payroll application server", class: "server", environment: "production", businessArea: "hr-finance", supportGroup: "HR Applications" },
        { id: "ci-20433", name: "payroll", description: "Payroll and pension payments", class: "application", environment: "production", businessArea: "hr-finance", supportGroup: "HR Applications" },
        { id: "ci-20502", name: "ledger-db", description: "General ledger database cluster", class: "database_cluster", environment: "production", businessArea: "accounting", supportGroup: "Database Operations" },
        { id: "ci-20610", name: "member-portal-db", description: "Member portal database cluster", class: "database_cluster", environment: "production", businessArea: "member-portal", supportGroup: "Database Operations" },
        { id: "ci-20611", name: "member-portal-web", description: "Member portal web servers", class: "server", environment: "production", businessArea: "member-portal", supportGroup: "Web Operations" },
        { id: "ci-20790", name: "san-b", description: "Storage array B, data centre Ballerup", class: "storage", environment: "production", businessArea: "infrastructure", supportGroup: "Storage" },
    ];

    const runs = [];
    const add = (ciId, jobId, jobName, start, end, canBeMoved) => {
        runs.push({ jobId, jobName, ciId, start: "2026-10-" + start + ":00Z", end: "2026-10-" + end + ":00Z", canBeMoved });
    };
    const two = n => (n < 10 ? "0" + n : "" + n);
    // 5 October is a Monday
    for (let day = 5; day <= 23; day++) {
        const d = two(day);
        const next = two(day + 1);
        const weekday = (day - 5) % 7;
        if (weekday < 5) {
            add("ci-20417", "JOB-311", "Bank file check", d + "T04:30", d + "T05:00", false);
            add("ci-20417", "JOB-305", "Time sheet import", d + "T10:00", d + "T10:25", true);
        }
        if (day === 15) {
            add("ci-20417", "JOB-300", "Database statistics", d + "T18:10", d + "T18:50", true);
            add("ci-20417", "JOB-340", "Payroll trial run October", d + "T19:00", d + "T22:20", false);
            add("ci-20417", "JOB-302", "Full backup", d + "T22:30", next + "T00:10", false);
        } else {
            add("ci-20417", "JOB-300", "Database statistics", d + "T19:00", d + "T19:40", true);
            add("ci-20417", "JOB-302", "Full backup", d + "T21:30", d + "T23:15", false);
        }
        if (weekday === 0 || weekday === 2) add("ci-20417", "JOB-308", "Index rebuild", next + "T02:30", next + "T03:15", true);
        add("ci-20502", "JOB-410", "Ledger posting", d + "T20:00", d + "T22:45", false);
        add("ci-20610", "JOB-502", "Portal backup", d + "T23:00", d + "T23:50", false);
    }

    const changes = [
        { number: "CHG0048102", title: "Kernel update payroll application servers", status: "completed", risk: "low", plannedStart: "2026-10-06T19:00:00Z", plannedEnd: "2026-10-06T21:00:00Z", affectedCiIds: ["ci-20431", "ci-20432"], assignedTo: "Mette Lund" },
        { number: "CHG0048190", title: "Certificate change ledger", status: "approved", risk: "low", plannedStart: "2026-10-13T18:30:00Z", plannedEnd: "2026-10-13T19:00:00Z", affectedCiIds: ["ci-20502"], assignedTo: "Jonas Friis" },
        { number: "CHG0048211", title: "Firmware update storage array B", status: "approved", risk: "high", plannedStart: "2026-10-13T23:30:00Z", plannedEnd: "2026-10-14T02:30:00Z", affectedCiIds: ["ci-20790", "ci-20417", "ci-20502"], assignedTo: "Henrik Skov" },
        { number: "CHG0048235", title: "Member portal release 14.2", status: "approved", risk: "medium", plannedStart: "2026-10-14T22:00:00Z", plannedEnd: "2026-10-15T02:00:00Z", affectedCiIds: ["ci-20611", "ci-20610"], assignedTo: "Camilla Holm" },
        { number: "CHG0048177", title: "Move payroll cluster to new VLAN", status: "cancelled", risk: "medium", plannedStart: "2026-10-14T23:30:00Z", plannedEnd: "2026-10-15T01:30:00Z", affectedCiIds: ["ci-20417"], assignedTo: "Jonas Friis" },
        { number: "CHG0048260", title: "Refresh payroll test copy", status: "approved", risk: "low", plannedStart: "2026-10-15T08:00:00Z", plannedEnd: "2026-10-15T11:00:00Z", affectedCiIds: ["ci-20418"], assignedTo: "Mette Lund" },
        { number: "CHG0048266", title: "Add monitoring agent to payroll cluster", status: "requested", risk: "low", plannedStart: "2026-10-16T19:45:00Z", plannedEnd: "2026-10-16T20:30:00Z", affectedCiIds: ["ci-20417"], assignedTo: null },
    ];

    const freezes = [
        { id: "FRZ-26-07", name: "Q3 closing", start: "2026-10-09T16:00:00Z", end: "2026-10-13T06:00:00Z", businessAreas: ["accounting", "hr-finance"] },
        { id: "FRZ-26-08", name: "Autumn letter to members", start: "2026-10-14T06:00:00Z", end: "2026-10-18T22:00:00Z", businessAreas: ["member-letters"] },
        { id: "FRZ-26-09", name: "Year end", start: "2026-12-18T17:00:00Z", end: "2027-01-04T07:00:00Z", businessAreas: ["all"] },
    ];

    const known = id => {
        if (!items.some(i => i.id === id)) throw new Error("Configuration item not found: " + id);
    };

    return {
        findConfigurationItems({ query }) {
            const words = query.toLowerCase().split(" ").filter(w => w);
            return {
                items: items.filter(i => words.every(w => (i.name + " " + i.description).toLowerCase().indexOf(w) >= 0)),
            };
        },
        listScheduledRuns({ ciId, from, to }) {
            known(ciId);
            const found = runs.filter(r => r.ciId === ciId && r.start < to && r.end > from);
            return { runs: found.sort((a, b) => (a.start < b.start ? -1 : 1)) };
        },
        listChanges({ from, to, ciId }) {
            if (ciId) known(ciId);
            const found = changes.filter(c =>
                c.plannedStart < to && c.plannedEnd > from && (!ciId || c.affectedCiIds.indexOf(ciId) >= 0));
            return { changes: found.sort((a, b) => (a.plannedStart < b.plannedStart ? -1 : 1)) };
        },
        listChangeFreezes({ from, to }) {
            return { freezes: freezes.filter(f => f.start < to && f.end > from) };
        },
    };
}
