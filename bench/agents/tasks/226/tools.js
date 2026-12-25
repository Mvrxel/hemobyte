(now) => {
    const projects = [
        { id: "P-2024-17", name: "Data warehouse renewal", costCentre: "71020", status: "closed" },
        { id: "P-2025-04", name: "E-invoicing", costCentre: "71040", status: "active" },
        { id: "P-2025-11", name: "Grants portal", costCentre: "71055", status: "active" },
        { id: "P-2026-02", name: "Intranet search", costCentre: "71010", status: "active" },
    ];
    const people = [
        ["X-301", "Katharina Moser", "Kernwerk IT GmbH", "Lead developer", 880, "2027-03-31"],
        ["X-302", "Florian Huber", "Kernwerk IT GmbH", "Developer", 760, "2027-03-31"],
        ["X-303", "Milica Jovanović", "Lindtner & Partner OG", "Test engineer", 680, "2026-12-31"],
        ["X-304", "David Pichler", "Lindtner & Partner OG", "Developer", 720, "2026-12-31"],
        ["X-305", "Réka Szabó", "Datenbrücke Solutions GmbH", "Interface specialist", 800, "2027-06-30"],
        ["X-306", "Georg Stadler", "Lindtner & Partner OG", "Designer", 640, "2027-01-31"],
        ["X-307", "Anna Wimmer", "Kernwerk IT GmbH", "Developer", 760, "2027-03-31"],
    ].map(p => ({ personId: p[0], name: p[1], supplier: p[2], role: p[3], dayRate: p[4], contractEnd: p[5] }));
    const two = n => (n < 10 ? "0" : "") + n;
    const invoicing = ["X-301", "X-302", "E-1042", "X-303", "X-304", "E-1077", "X-305", "E-1103"];
    const grants = ["X-306", "X-307", "X-303", "E-1088"];
    const hours = [8, 7.5, 8, 8.25, 6, 8, 7.75, 8.5];
    const notes = [null, "Meeting with the tax office", null, null, "Test with the supplier data", null, null, "Release"];
    const entries = [];
    let n = 0;
    const add = (projectId, personId, date, h, status, note) => {
        entries.push({ id: "TS-" + (640210 + n * 3), projectId, personId, date, hours: h, status, note });
        n++;
    };
    // Day 0 is Monday, 19 October 2026; the last one is 2 December.
    for (let d = 0; d <= 44; d++) {
        if (d % 7 > 4) continue;
        const date = d <= 12 ? "2026-10-" + two(19 + d) : d <= 42 ? "2026-11-" + two(d - 12) : "2026-12-" + two(d - 42);
        invoicing.forEach((personId, p) => {
            if ((d * 5 + p * 7) % 19 === 0) return;
            const x = (d * 7 + p * 11) % 37;
            const status = d > 42 ? "submitted" : x === 3 ? "rejected" : d >= 38 && x % 5 === 4 ? "submitted" : "approved";
            add("P-2025-04", personId, date, hours[(d * 3 + p * 5) % 8], status, notes[(d + p * 3) % 8]);
        });
        grants.forEach((personId, p) => {
            if (personId === "X-303" && d % 7 !== 2) return;
            add("P-2025-11", personId, date, personId === "X-303" ? 2 : hours[(d + p * 3) % 8], d > 42 ? "submitted" : "approved", null);
        });
    }
    const budgets = {
        "P-2025-04 2025": [
            { category: "external_staff", planned: 420000, spent: 407815.5, spentUntil: "2025-12-31" },
            { category: "licences", planned: 30000, spent: 28440, spentUntil: "2025-12-31" },
        ],
        "P-2025-04 2026": [
            { category: "external_staff", planned: 780000, spent: 645270.25, spentUntil: "2026-10-31" },
            { category: "licences", planned: 46000, spent: 41180, spentUntil: "2026-10-31" },
            { category: "hardware", planned: 12000, spent: 3499.9, spentUntil: "2026-10-31" },
            { category: "training", planned: 8000, spent: 5200, spentUntil: "2026-10-31" },
        ],
        "P-2025-11 2026": [
            { category: "external_staff", planned: 350000, spent: 281904, spentUntil: "2026-10-31" },
            { category: "licences", planned: 15000, spent: 9600, spentUntil: "2026-10-31" },
        ],
    };
    return {
        listProjects() {
            return { projects };
        },
        listTimesheetEntries({ projectId, from, to, page = 1 }) {
            if (!projects.some(p => p.id === projectId)) throw new Error("Project not found: " + projectId);
            const found = entries.filter(e => e.projectId === projectId && e.date >= from && e.date <= to);
            return { entries: found.slice((page - 1) * 100, page * 100), nextPage: page * 100 < found.length ? page + 1 : null };
        },
        listExternalStaff() {
            return { people };
        },
        getProjectBudget({ projectId, year }) {
            const lines = budgets[projectId + " " + year];
            if (!lines) throw new Error("No budget for project " + projectId + " in " + year);
            return { projectId, year, currency: "EUR", lines };
        },
    };
}
