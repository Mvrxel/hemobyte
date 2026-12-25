(now) => {
    const clients = [
        { id: "cl_201", name: "Brennan & Daughters Kitchens", contactName: "Aoife Brennan", contactPhone: "+353 42 555 0142", currency: "EUR", status: "active", clientSince: "2024-02-01" },
        { id: "cl_204", name: "Boyne Candle Company", contactName: "Declan Reilly", contactPhone: null, currency: "EUR", status: "ended", clientSince: "2024-05-13" },
        { id: "cl_207", name: "Carrick Physio", contactName: "Niamh Duffy", contactPhone: "+353 42 555 0178", currency: "EUR", status: "active", clientSince: "2024-09-02" },
        { id: "cl_212", name: "Slieve Gullion Glamping", contactName: "Patrick McArdle", contactPhone: "+44 28 5550 0119", currency: "GBP", status: "active", clientSince: "2025-03-17" },
        { id: "cl_215", name: "Oriel Driving School", contactName: "Tomasz Zielinski", contactPhone: "+353 42 555 0103", currency: "EUR", status: "active", clientSince: "2025-08-25" },
        { id: "cl_221", name: "Murtagh Roofing", contactName: "Sean Murtagh", contactPhone: "+353 87 555 0166", currency: "EUR", status: "active", clientSince: "2026-11-01" },
    ];
    const campaigns = [
        ["cp_3310", "cl_201", "Fitted kitchens Louth", "leads", "running", "2024-02-12"],
        ["cp_3311", "cl_201", "Brochure requests", "leads", "running", "2024-06-03"],
        ["cp_3388", "cl_201", "Showroom video", "awareness", "running", "2026-09-07"],
        ["cp_3325", "cl_204", "Candle gift sets", "leads", "ended", "2024-05-20"],
        ["cp_3341", "cl_207", "Sports injuries", "leads", "running", "2024-09-09"],
        ["cp_3342", "cl_207", "Back pain", "leads", "running", "2024-09-09"],
        ["cp_3343", "cl_207", "Pilates class", "leads", "ended", "2025-01-06"],
        ["cp_3360", "cl_212", "Winter breaks", "leads", "running", "2025-10-01"],
        ["cp_3361", "cl_212", "Hen parties", "leads", "paused", "2026-01-15"],
        ["cp_3362", "cl_212", "Stargazing reel", "awareness", "running", "2026-10-05"],
        ["cp_3374", "cl_215", "Learner lessons", "leads", "running", "2025-08-28"],
        ["cp_3375", "cl_215", "Pre-test lessons", "leads", "running", "2026-02-02"],
        ["cp_3401", "cl_221", "Storm damage repairs", "leads", "running", "2026-11-02"],
        ["cp_3402", "cl_221", "Flat roofs", "leads", "running", "2026-11-09"],
    ].map(c => ({ id: c[0], clientId: c[1], name: c[2], objective: c[3], status: c[4], startDate: c[5] }));
    // campaign, impressions, clicks, cost in cents, leads
    const reports = {
        "2026-10": [
            ["cp_3310", 18240, 402, 41236, 11],
            ["cp_3311", 7415, 166, 13820, 6],
            ["cp_3388", 31870, 118, 9500, 0],
            ["cp_3341", 6920, 241, 18642, 14],
            ["cp_3342", 5130, 158, 12290, 8],
            ["cp_3360", 11480, 287, 16475, 9],
            ["cp_3361", 4260, 97, 8830, 4],
            ["cp_3362", 22310, 74, 6000, 1],
            ["cp_3374", 5870, 203, 9764, 12],
            ["cp_3375", 2940, 112, 5415, 7],
        ],
        "2026-11": [
            ["cp_3310", 19105, 389, 45590, 9],
            ["cp_3311", 7022, 149, 14175, 5],
            ["cp_3388", 40215, 151, 12000, 1],
            ["cp_3341", 7340, 262, 20118, 16],
            ["cp_3342", 5275, 163, 13056, 8],
            ["cp_3360", 16890, 431, 24810, 15],
            ["cp_3362", 21940, 69, 6000, 0],
            ["cp_3374", 6210, 219, 11802, 12],
            ["cp_3375", 3105, 121, 6087, 8],
            ["cp_3401", 8730, 194, 22140, 10],
            ["cp_3402", 4015, 81, 9655, 3],
        ],
        "2026-12": [
            ["cp_3310", 640, 14, 1522, 0],
            ["cp_3311", 231, 5, 468, 0],
            ["cp_3388", 1290, 4, 400, 0],
            ["cp_3341", 246, 9, 671, 1],
            ["cp_3342", 174, 6, 433, 0],
            ["cp_3360", 602, 15, 884, 1],
            ["cp_3362", 715, 2, 200, 0],
            ["cp_3374", 205, 7, 390, 0],
            ["cp_3375", 98, 4, 197, 0],
            ["cp_3401", 311, 8, 846, 1],
            ["cp_3402", 150, 3, 322, 0],
        ],
    };
    const check = clientId => {
        if (!clients.some(c => c.id === clientId)) throw new Error("Unknown client: " + clientId);
    };
    return {
        listClients() {
            return { clients };
        },
        listCampaigns({ clientId }) {
            check(clientId);
            return { campaigns: campaigns.filter(c => c.clientId === clientId) };
        },
        getMonthlyReport({ clientId, month }) {
            check(clientId);
            if (!reports[month]) throw new Error("No report available for " + month);
            const own = campaigns.filter(c => c.clientId === clientId).map(c => c.id);
            const rows = reports[month]
                .filter(r => own.indexOf(r[0]) >= 0)
                .map(r => ({ campaignId: r[0], impressions: r[1], clicks: r[2], costMicros: r[3] * 10000, leads: r[4] }));
            return { clientId, month, rows };
        },
    };
}
