(now) => {
    const staff = {
        HM: ["Helen Marsh", "partner"],
        RD: ["Rupert Dalgleish", "partner"],
        AK: ["Anjali Kapoor", "senior_associate"],
        OP: ["Owen Pryce", "associate"],
        FT: ["Freya Thorne", "trainee"],
        LS: ["Lucy Sandford", "paralegal"],
    };
    const cents = x => Math.round(x * 100) / 100;
    const entries = rows => rows.map((r, i) => ({
        line: i + 1, date: r[0], lawyer: staff[r[1]][0], grade: staff[r[1]][1], activity: r[2], narrative: r[3],
        hours: r[4], rate: r[5], amount: cents(r[4] * r[5]),
    }));
    const invoice = (number, matterId, matterName, issuedOn, dueOn, status, rows, expenses) => {
        const timeEntries = entries(rows);
        const net = cents(timeEntries.reduce((sum, t) => sum + t.amount, 0) + expenses.reduce((sum, e) => sum + e.amount, 0));
        return {
            number, firmId: "firm_marlowe", firmName: "Marlowe Finch LLP", matterId, matterName, issuedOn, dueOn, status,
            timeEntries, expenses, netTotal: net, vatPercent: 20, grossTotal: cents(net * 1.2),
        };
    };
    const invoices = [
        invoice("MF-20871", "mat_castellan", "Castellan arbitration", "2026-02-06", "2026-03-08", "received", [
            ["2025-12-02", "HM", "advice", "Call with client on strategy for the hearing", 1.2, 520],
            ["2025-12-02", "AK", "drafting", "Second witness statement of Mr Lowe", 4.5, 390],
            ["2025-12-04", "OP", "research", "Case law on limitation clauses", 5.2, 295],
            ["2025-12-05", "FT", "research", "Chronology of deliveries 2021 to 2023", 6, 150],
            ["2025-12-09", "HM", "drafting", "Review of witness statements", 2.4, 540],
            ["2025-12-10", "AK", "correspondence", "Letters to the tribunal and to the other side", 1.6, 390],
            ["2025-12-11", "OP", "drafting", "Disclosure list, first draft", 7.1, 295],
            ["2025-12-15", "HM", "advice", "Settlement options, call with general counsel", 1.5, 540],
            ["2025-12-16", "LS", "administration", "Filing and indexing of incoming post", 3.5, 125],
            ["2025-12-17", "AK", "drafting", "Reply to the statement of defence", 6.8, 405],
            ["2025-12-18", "OP", "drafting", "Disclosure list, final", 3.9, 295],
            ["2026-01-06", "HM", "advice", "Preparation of the hearing with counsel", 3, 540],
            ["2026-01-07", "AK", "drafting", "Skeleton argument", 8.2, 405],
            ["2026-01-08", "OP", "drafting", "Hearing bundle, sections A to D", 6.5, 305],
            ["2026-01-09", "LS", "drafting", "Page numbering and references in the bundle", 5.5, 130],
            ["2026-01-12", "OP", "research", "Damages, comparison of expert reports", 4.4, 405],
            ["2026-01-13", "LS", "administration", "Copying and binding of the bundle", 4, 130],
            ["2026-01-19", "HM", "travel", "Train from London to Edinburgh", 4.6, 540],
            ["2026-01-19", "AK", "travel", "Train from London to Edinburgh", 4.6, 202.5],
            ["2026-01-20", "HM", "hearing", "Hearing, day 1", 7.5, 540],
            ["2026-01-20", "AK", "hearing", "Hearing, day 1", 7.5, 405],
            ["2026-01-21", "HM", "hearing", "Hearing, day 2", 6, 540],
            ["2026-01-21", "AK", "hearing", "Hearing, day 2", 6, 405],
            ["2026-01-22", "HM", "travel", "Train from Edinburgh to London", 4.8, 270],
            ["2026-01-22", "AK", "travel", "Train from Edinburgh to London", 4.8, 202.5],
            ["2026-01-27", "OP", "correspondence", "Summary of the hearing for the client", 2.3, 305],
        ], [
            { description: "Train tickets, two people, return", amount: 486.4 },
            { description: "Hotel Edinburgh, two people, three nights", amount: 1074 },
            { description: "Courier, hearing bundles", amount: 92.35 },
        ]),
        invoice("MF-20655", "mat_castellan", "Castellan arbitration", "2025-12-05", "2026-01-04", "paid", [
            ["2025-11-04", "HM", "advice", "Review of the statement of defence", 2.8, 520],
            ["2025-11-06", "AK", "drafting", "First witness statement of Mr Lowe", 5.5, 390],
            ["2025-11-13", "OP", "research", "Delivery terms in the 2021 contract", 4, 295],
        ], []),
        invoice("MF-20880", "mat_staffing", "Employment advice", "2026-02-09", "2026-03-11", "received", [
            ["2026-01-14", "RD", "advice", "Changes to the bonus scheme", 1.8, 495],
            ["2026-01-23", "FT", "research", "Notice periods for part-time staff", 3.2, 140],
        ], []),
    ];
    const rates = (from2025, from2026) => {
        const list = [];
        const grades = ["partner", "senior_associate", "associate", "trainee", "paralegal"];
        grades.forEach((grade, i) => {
            list.push({ grade, hourlyRate: from2025[i], validFrom: "2025-01-01", validTo: "2025-12-31" });
            list.push({ grade, hourlyRate: from2026[i], validFrom: "2026-01-01", validTo: null });
        });
        return list;
    };
    const letters = [
        { id: "eng_0117", firmId: "firm_marlowe", matterId: "mat_staffing", matterName: "Employment advice", signedOn: "2025-01-10", rates: rates([480, 360, 270, 135, 115], [495, 370, 280, 140, 120]), travelTimePercent: 0, notChargeable: ["administration", "travel"], feeCap: 40000, paymentTermsDays: 30 },
        { id: "eng_0142", firmId: "firm_marlowe", matterId: "mat_castellan", matterName: "Castellan arbitration", signedOn: "2025-04-28", rates: rates([520, 390, 295, 150, 125], [540, 405, 305, 155, 130]), travelTimePercent: 50, notChargeable: ["administration"], feeCap: null, paymentTermsDays: 30 },
        { id: "eng_0098", firmId: "firm_hollis", matterId: "mat_lease", matterName: "Lease of the Reading office", signedOn: "2024-09-02", rates: rates([410, 320, 250, 120, 105], [425, 330, 260, 125, 110]), travelTimePercent: 100, notChargeable: [], feeCap: 25000, paymentTermsDays: 45 },
    ];
    return {
        getInvoice({ invoiceNumber }) {
            const found = invoices.find(i => i.number === invoiceNumber);
            if (!found) throw new Error("No invoice with number " + invoiceNumber);
            return found;
        },
        listEngagementLetters({ firmId }) {
            return { letters: letters.filter(l => l.firmId === firmId).map(l => ({ id: l.id, matterId: l.matterId, matterName: l.matterName, signedOn: l.signedOn })) };
        },
        getEngagementLetter({ id }) {
            const letter = letters.find(l => l.id === id);
            if (!letter) throw new Error("No engagement letter with id " + id);
            return letter;
        },
    };
}
