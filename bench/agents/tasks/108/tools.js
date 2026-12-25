(now) => {
    const regions = ["Northeast", "Southeast", "Midwest", "Southwest", "West"];
    const owners = {
        Northeast: ["Alicia Romano", "Ben Kowalczyk"],
        Southeast: ["Terrence Boyd", "Maya Castellanos"],
        Midwest: ["Karen Lindqvist", "Joel Amundson"],
        Southwest: ["Rosa Villarreal", "Dale Hutchins"],
        West: ["Minh Tran", "Stephanie Oakes"],
    };
    const accounts = ["Harmon County Schools", "Bluewater Insurance", "Caldwell Medical Center", "Ridgeline Bank", "City of Fairmont", "Tessera Labs", "Pinecrest University", "Orchard Foods",
        "Summit Rail", "Lakeshore Health Plan", "Department of Revenue", "Granite Credit Union", "Marlow & Pike LLP", "Westbrook Library System", "Cobalt Aerospace", "Union Freight", "Northgate Realty"];
    const products = ["workstations", "conference rooms", "seating refresh", "new floor fit-out", "lobby furniture", "acoustic booths"];
    const months = ["2024-11", "2024-12", "2025-01", "2025-02", "2025-03", "2025-04", "2025-05", "2025-06", "2025-07", "2025-08", "2025-09", "2025-10", "2025-11", "2025-12",
        "2026-01", "2026-02", "2026-03"];
    const later = ["2026-04", "2026-05", "2026-06", "2026-07"];
    const openStages = ["qualification", "proposal", "negotiation"];
    const reasons = ["price", "competitor", "no budget", "price", "timing"];
    const two = n => (n < 10 ? "0" : "") + n;

    const opportunities = [];
    for (let i = 0; i < 380; i++) {
        const mix = (i * i * 37 + i * 11) % 101;
        const region = regions[((i * i * 50 + i * 10) % 211) % 5];
        const limit = 36 + regions.indexOf(region) * 3 + (i > 300 ? 6 : 0);
        const open = i % 8 === 5;
        const stage = open ? openStages[i % 3] : mix < limit ? "won" : "lost";
        const month = open ? later[(i >> 3) % 4] : months[Math.floor(i * 17 / 380)];
        const account = accounts[(i * 5 + 3) % accounts.length];
        const product = products[(i * 7 + Math.floor(i / 6)) % products.length];
        opportunities.push({
            id: "OPP-" + (41000 + i * 3),
            name: account + ": " + product,
            accountName: account,
            region,
            stage,
            amount: stage !== "won" && i % 13 === 4 ? null : 6400 + ((i * 7919) % 113) * 850 + (i % 4) * 125,
            closeDate: month + "-" + two(open ? 10 + (i * 5) % 18 : 1 + (i * 11) % 28),
            lostReason: stage === "lost" ? reasons[(i * 3 + Math.floor(i / 10)) % reasons.length] : null,
            ownerName: owners[region][i % 2],
        });
    }
    return {
        listOpportunities({ region, stage, closeDateFrom, closeDateTo, page = 1 } = {}) {
            const found = opportunities.filter(o => (!region || o.region === region) && (!stage || o.stage === stage)
                && (!closeDateFrom || o.closeDate >= closeDateFrom.slice(0, 10)) && (!closeDateTo || o.closeDate <= closeDateTo.slice(0, 10)));
            return {
                opportunities: found.slice((page - 1) * 100, page * 100).map(o => ({ ...o })),
                totalCount: found.length,
                nextPage: page * 100 < found.length ? page + 1 : null,
            };
        },
    };
}
