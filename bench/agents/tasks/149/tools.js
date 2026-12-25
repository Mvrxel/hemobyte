(now) => {
    const contracts = [
        { id: "C-1188", title: "Mutual NDA", counterparty: "Halvorsen Marine AS", type: "nda", status: "active", owner: "Marit Aasen", paymentTermsDays: null, startDate: "2023-05-02", endDate: null },
        { id: "C-1204", title: "Deck crane and winch maintenance", counterparty: "Halvorsen Marine AS", type: "service", status: "active", owner: "Jonas Eide", paymentTermsDays: 60, startDate: "2023-09-01", endDate: "2027-08-31" },
        { id: "C-1207", title: "Berth 4 lease", counterparty: "Port of Fjellvik", type: "lease", status: "active", owner: "Marit Aasen", paymentTermsDays: 14, startDate: "2021-01-01", endDate: "2030-12-31" },
        { id: "C-1216", title: "Marine diesel supply", counterparty: "Nordkapp Bunkers AS", type: "purchase", status: "active", owner: "Tobias Lindqvist", paymentTermsDays: 21, startDate: "2024-01-01", endDate: "2026-12-31" },
        { id: "C-1221", title: "Life raft inspection", counterparty: "SafeSea Service AB", type: "service", status: "active", owner: "Jonas Eide", paymentTermsDays: 30, startDate: "2024-03-15", endDate: "2027-03-14" },
        { id: "C-1230", title: "Hull paint", counterparty: "Coatwell Marine Paints BV", type: "purchase", status: "active", owner: "Tobias Lindqvist", paymentTermsDays: 60, startDate: "2024-06-01", endDate: "2027-05-31" },
        { id: "C-1098", title: "Radar upgrade", counterparty: "Skagen Electronics A/S", type: "purchase", status: "ended", owner: "Jonas Eide", paymentTermsDays: 45, startDate: "2021-10-01", endDate: "2023-06-30" },
        { id: "C-1243", title: "Crew travel", counterparty: "Fjordreiser AS", type: "service", status: "active", owner: "Silje Bakken", paymentTermsDays: 30, startDate: "2025-01-01", endDate: "2026-12-31" },
    ];
    const users = {
        ja: { userId: "u_jeide", name: "Jonas Eide", department: "Technical" },
        ma: { userId: "u_maasen", name: "Marit Aasen", department: "Legal" },
        sb: { userId: "u_sbakken", name: "Silje Bakken", department: "Finance" },
        tl: { userId: "u_tlindqvist", name: "Tobias Lindqvist", department: "Purchasing" },
        hk: { userId: "u_hkrogh", name: "Henrik Krogh", department: "Purchasing" },
    };
    // newest first: contract, time, user, field, old, new, comment
    const changes = [
        ["C-1204", "2026-08-31T06:48:12Z", "ja", "document", null, "Service report August 2026.pdf", null],
        ["C-1204", "2026-08-04T07:15:40Z", "ja", "document", null, "Service report July 2026.pdf", null],
        ["C-1204", "2026-07-21T11:02:09Z", "sb", "tags", "maintenance", "maintenance, opex", null],
        ["C-1204", "2026-07-02T08:20:31Z", "ja", "document", null, "Service report June 2026.pdf", null],
        ["C-1204", "2026-06-18T13:37:55Z", "ja", "contactPerson", "Kari Nygaard", "Lars Halvorsen", "Kari has left the company"],
        ["C-1204", "2026-06-02T07:44:18Z", "ja", "document", null, "Service report May 2026.pdf", null],
        ["C-1204", "2026-05-05T08:01:27Z", "ja", "document", null, "Service report April 2026.pdf", null],
        ["C-1204", "2026-04-28T12:26:03Z", "ma", "noticePeriodDays", "60", "90", "Corrected, the signed contract says 90 days"],
        ["C-1204", "2026-04-07T06:59:50Z", "ja", "document", null, "Service report March 2026.pdf", null],
        ["C-1188", "2026-03-24T10:12:00Z", "ma", "contactPerson", "Kari Nygaard", null, null],
        ["C-1204", "2026-03-19T14:08:36Z", "sb", "annualValue", "1840000", "1895000", "Price adjustment for 2026"],
        ["C-1204", "2026-03-12T09:30:14Z", "hk", "document", null, "Amendment 2 signed.pdf", null],
        ["C-1204", "2026-03-12T09:28:47Z", "hk", "paymentTermsDays", "30", "60", "Amendment 2, agreed with Lars Halvorsen at the annual review on 5 March"],
        ["C-1204", "2026-03-03T08:11:22Z", "ja", "document", null, "Service report February 2026.pdf", null],
        ["C-1204", "2026-02-03T07:52:05Z", "ja", "document", null, "Service report January 2026.pdf", null],
        ["C-1204", "2026-01-08T10:40:33Z", "ja", "document", null, "Service report December 2025.pdf", null],
        ["C-1204", "2025-12-02T08:05:41Z", "ja", "document", null, "Service report November 2025.pdf", null],
        ["C-1204", "2025-11-04T07:36:19Z", "ja", "document", null, "Service report October 2025.pdf", null],
        ["C-1204", "2025-10-14T12:55:08Z", "tl", "owner", "Tobias Lindqvist", "Jonas Eide", "Handover to Technical"],
        ["C-1204", "2025-09-02T09:17:44Z", "tl", "document", null, "Service report August 2025.pdf", null],
        ["C-1204", "2025-03-20T13:21:30Z", "sb", "annualValue", "1790000", "1840000", "Price adjustment for 2025"],
        ["C-1204", "2025-01-15T08:48:57Z", "tl", "document", null, "Insurance certificate 2025.pdf", null],
        ["C-1204", "2024-09-10T11:33:26Z", "tl", "endDate", "2026-08-31", "2027-08-31", "Amendment 1"],
        ["C-1204", "2024-09-10T11:31:02Z", "tl", "document", null, "Amendment 1 signed.pdf", null],
        ["C-1204", "2024-02-06T09:09:15Z", "tl", "paymentTermsDays", "45", "30", "Typing mistake, should be 30 as in clause 9.2"],
        ["C-1204", "2023-09-01T06:30:00Z", "ma", "status", "draft", "active", null],
        ["C-1204", "2023-08-28T14:19:53Z", "ma", "document", null, "Contract signed.pdf", null],
        ["C-1204", "2023-08-15T10:02:11Z", "tl", "paymentTermsDays", null, "45", null],
        ["C-1204", "2023-08-15T10:01:36Z", "tl", "title", "Winch maintenance", "Deck crane and winch maintenance", null],
        ["C-1188", "2023-05-02T12:00:41Z", "ma", "status", "draft", "active", null],
        ["C-1188", "2023-05-02T11:58:20Z", "ma", "document", null, "NDA Halvorsen signed.pdf", null],
        ["C-1230", "2025-02-11T09:44:12Z", "tl", "paymentTermsDays", "30", "60", "New group standard for paint suppliers"],
        ["C-1230", "2024-06-01T06:00:00Z", "tl", "status", "draft", "active", null],
        ["C-1216", "2024-01-01T07:10:00Z", "tl", "status", "draft", "active", null],
    ].map((r, i) => ({ id: "chg_" + (90412 - i * 17), contractId: r[0], changedAt: r[1], changedBy: users[r[2]], field: r[3], oldValue: r[4], newValue: r[5], comment: r[6] }));
    return {
        searchContracts({ query }) {
            const q = query.trim().toLowerCase();
            return { contracts: contracts.filter(c => (c.title + "\n" + c.counterparty).toLowerCase().indexOf(q) >= 0) };
        },
        getChangeHistory({ contractId, page = 1 }) {
            if (!contracts.some(c => c.id === contractId)) throw new Error("Unknown contract: " + contractId);
            const found = changes.filter(c => c.contractId === contractId);
            return { changes: found.slice((page - 1) * 20, page * 20), nextPage: page * 20 < found.length ? page + 1 : null };
        },
    };
}
