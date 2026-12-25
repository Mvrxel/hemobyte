(now) => {
    const suppliers = [
        { id: "S-2041", name: "Norvik Testing GmbH", vatNumber: "DE298114507", paymentTermsDays: 30, active: true },
        { id: "S-2077", name: "Brenner Consulting AG", vatNumber: "DE811340926", paymentTermsDays: 14, active: true },
        { id: "S-1903", name: "Norddruck KG", vatNumber: "DE134520718", paymentTermsDays: 30, active: false },
    ];
    const invoices = [
        { id: "INV-60881", supplierId: "S-2041", number: "NT-2026-0214", periodStart: "2026-02-01", periodEnd: "2026-02-28", issuedOn: "2026-03-03", dueOn: "2026-04-02", currency: "EUR", net: 61340, vat: 11654.6, gross: 72994.6, status: "received" },
        { id: "INV-60412", supplierId: "S-2041", number: "NT-2026-0109", periodStart: "2026-01-01", periodEnd: "2026-01-31", issuedOn: "2026-02-03", dueOn: "2026-03-05", currency: "EUR", net: 57920, vat: 11004.8, gross: 68924.8, status: "paid" },
        { id: "INV-59977", supplierId: "S-2041", number: "NT-2025-1188", periodStart: "2025-12-01", periodEnd: "2025-12-31", issuedOn: "2026-01-05", dueOn: "2026-02-04", currency: "EUR", net: 40250, vat: 7647.5, gross: 47897.5, status: "paid" },
        { id: "INV-60874", supplierId: "S-2077", number: "26-00317", periodStart: "2026-02-01", periodEnd: "2026-02-28", issuedOn: "2026-03-02", dueOn: "2026-03-16", currency: "EUR", net: 18400, vat: 3496, gross: 21896, status: "approved" },
    ];
    const contractors = [
        { id: "C-501", name: "Jonas Reimer", role: "Test manager", supplierId: "S-2041", startDate: "2025-10-01", endDate: null },
        { id: "C-502", name: "Milena Petrova", role: "Test analyst", supplierId: "S-2041", startDate: "2025-10-01", endDate: null },
        { id: "C-503", name: "Farid Azizi", role: "Test analyst", supplierId: "S-2041", startDate: "2025-11-17", endDate: null },
        { id: "C-504", name: "Katrin Holm", role: "Automation tester", supplierId: "S-2041", startDate: "2026-01-07", endDate: null },
        { id: "C-505", name: "Lukas Vogt", role: "Load tester", supplierId: "S-2041", startDate: "2026-01-19", endDate: "2026-02-27" },
        { id: "C-611", name: "Birgit Sommer", role: "Process consultant", supplierId: "S-2077", startDate: "2026-01-12", endDate: null },
    ];
    const projects = [
        { id: "PF-11", name: "Claims Online", costCentre: "4711-20", owner: "Dr. Heike Brandt", status: "active" },
        { id: "PF-14", name: "Policy System Upgrade", costCentre: "4711-35", owner: "Stefan Kurz", status: "active" },
        { id: "PF-17", name: "Broker Portal", costCentre: "4820-10", owner: "Yasmin Demir", status: "active" },
        { id: "PF-19", name: "Payment Reconciliation", costCentre: "4905-02", owner: "Ralf Lindner", status: "active" },
        { id: "PF-22", name: "Motor Tariff 2027", costCentre: "4820-45", owner: "Yasmin Demir", status: "active" },
        { id: "PF-23", name: "Office Move Cologne", costCentre: "4100-08", owner: "Petra Weiss", status: "active" },
        { id: "PF-08", name: "Letter Templates", costCentre: "4711-12", owner: "Stefan Kurz", status: "closed" },
    ];

    // Working days: the last week of January, all of February and the first days of March 2026.
    const days = ["2026-01-26", "2026-01-27", "2026-01-28", "2026-01-29", "2026-01-30"];
    for (let d = 2; d <= 27; d++) {
        if (d % 7 !== 0 && d % 7 !== 1) days.push("2026-02-" + (d < 10 ? "0" + d : d));
    }
    days.push("2026-03-02", "2026-03-03", "2026-03-04");

    // Projects each person works on.
    const work = [
        ["C-501", ["PF-11", "PF-14", "PF-17"]],
        ["C-502", ["PF-11", "PF-11", "PF-17"]],
        ["C-503", ["PF-14", "PF-19"]],
        ["C-504", ["PF-11", "PF-14", "PF-22", "PF-11"]],
        ["C-505", ["PF-14", "PF-11", "PF-19"]],
        ["C-611", ["PF-19", "PF-17"]],
        ["E-118", ["PF-11"]],
        ["E-126", ["PF-23", "PF-14"]],
        ["E-139", ["PF-22", "PF-17", "PF-22"]],
    ];
    const mornings = [4, 3.5, 4.25, 4, 5, 3.75];
    const afternoons = [4, 3.5, 3.25, 2.75, 4];
    const notes = [null, "Regression test", null, "Test cases", null, null, "Defect retest", null];
    const entries = [];
    days.forEach((date, d) => {
        work.forEach(([personId, own], p) => {
            if (personId === "C-505" && date > "2026-02-27") return;
            if ((d * 3 + p * 5) % 23 === 0) return; // day off
            const add = (hours, slot) => {
                const n = entries.length;
                entries.push({
                    id: "TE-" + (310400 + n),
                    personId,
                    projectId: own[(d + slot) % own.length],
                    date,
                    hours,
                    status: date >= "2026-03-01" ? "submitted" : n % 29 === 17 ? "rejected" : "approved",
                    note: notes[(d + p) % notes.length],
                });
            };
            add(mornings[(d + p) % mornings.length], 0);
            add(afternoons[(d * 2 + p) % afternoons.length], 1);
        });
    });

    const checkSupplier = (supplierId) => {
        if (!suppliers.some(s => s.id === supplierId)) throw new Error("Supplier not found: " + supplierId);
    };
    return {
        searchSuppliers({ query }) {
            const text = query.toLowerCase();
            return { suppliers: suppliers.filter(s => s.name.toLowerCase().indexOf(text) >= 0) };
        },
        listInvoices({ supplierId }) {
            checkSupplier(supplierId);
            return { invoices: invoices.filter(i => i.supplierId === supplierId) };
        },
        listContractors({ supplierId }) {
            checkSupplier(supplierId);
            return { contractors: contractors.filter(c => c.supplierId === supplierId) };
        },
        listTimeEntries({ from, to, personId, projectId, page = 1 }) {
            const found = entries.filter(e =>
                e.date >= from && e.date <= to &&
                (!personId || e.personId === personId) &&
                (!projectId || e.projectId === projectId));
            return { entries: found.slice((page - 1) * 100, page * 100), nextPage: page * 100 < found.length ? page + 1 : null };
        },
        listProjects({ status }) {
            return { projects: projects.filter(p => !status || p.status === status) };
        },
    };
}
