(now) => {
    const tenders = [
        {
            id: "T-2026-014", title: "School catering for 41 primary schools", department: "Education", stage: "submitted",
            bidDeadline: "2026-05-11T11:00:00Z", openingAt: "2026-05-18T09:00:00Z", estimatedValue: 6400000,
            bidders: [
                { companyName: "Larkfield School Meals Ltd", companyNumber: "05518203", receivedAt: "2026-05-07T14:22:00Z" },
                { companyName: "Harvest Row Foods plc", companyNumber: "04417729", receivedAt: "2026-05-08T09:41:00Z" },
                { companyName: "Tablewright Catering Ltd", companyNumber: "07730916", receivedAt: "2026-05-08T16:05:00Z" },
                { companyName: "Copperpot Kitchens Ltd", companyNumber: "09162240", receivedAt: "2026-05-11T08:17:00Z" },
                { companyName: "Aldous & Bray Food Services Ltd", companyNumber: "02290581", receivedAt: "2026-05-11T10:38:00Z" },
            ],
            panel: [
                { personId: "P-1980", name: "Sian Probert", role: "chair" },
                { personId: "P-2098", name: "Priti Shah", role: "evaluator" },
                { personId: "P-2207", name: "Margaret Oyelaran", role: "evaluator" },
                { personId: "P-2276", name: "Ngozi Adeyemi", role: "evaluator" },
                { personId: "P-2314", name: "Douglas Finch", role: "evaluator" },
                { personId: "P-2451", name: "Tomasz Wilk", role: "adviser" },
                { personId: "P-2533", name: "Callum Reyes", role: "adviser" },
            ],
        },
        {
            id: "T-2026-011", title: "Playground inspections", department: "Parks", stage: "evaluation",
            bidDeadline: "2026-04-20T11:00:00Z", openingAt: "2026-04-22T09:00:00Z", estimatedValue: 88000,
            bidders: [
                { companyName: "PlaySafe Surveyors Ltd", companyNumber: "06620194", receivedAt: "2026-04-17T13:00:00Z" },
                { companyName: "Rowan Inspection Services Ltd", companyNumber: "08841127", receivedAt: "2026-04-20T09:12:00Z" },
            ],
            panel: [
                { personId: "P-2451", name: "Tomasz Wilk", role: "chair" },
                { personId: "P-2612", name: "Helen Dacre", role: "evaluator" },
            ],
        },
        {
            id: "T-2026-016", title: "School bus routes, lot 3", department: "Education", stage: "published",
            bidDeadline: "2026-06-01T11:00:00Z", openingAt: "2026-06-03T09:00:00Z", estimatedValue: 1750000,
            bidders: [],
            panel: [
                { personId: "P-1980", name: "Sian Probert", role: "chair" },
                { personId: "P-2314", name: "Douglas Finch", role: "evaluator" },
            ],
        },
        {
            id: "T-2025-038", title: "Library management system", department: "Culture", stage: "awarded",
            bidDeadline: "2025-10-13T11:00:00Z", openingAt: "2025-10-15T09:00:00Z", estimatedValue: 420000,
            bidders: [
                { companyName: "Folio Systems Ltd", companyNumber: "07008315", receivedAt: "2025-10-10T15:30:00Z" },
                { companyName: "Shelfmark Software Ltd", companyNumber: "09914402", receivedAt: "2025-10-13T10:02:00Z" },
            ],
            panel: [
                { personId: "P-2612", name: "Helen Dacre", role: "chair" },
                { personId: "P-2533", name: "Callum Reyes", role: "evaluator" },
            ],
        },
        {
            id: "T-2026-019", title: "Office cleaning, Town Hall", department: "Facilities", stage: "preparation",
            bidDeadline: "2026-07-06T11:00:00Z", openingAt: null, estimatedValue: 310000, bidders: [], panel: [],
        },
    ];
    const register = {
        "P-1980": { lastReviewedOn: "2026-01-14", interests: [] },
        "P-2098": {
            lastReviewedOn: "2026-01-20",
            interests: [
                { id: "INT-0731", organisation: "Larkfield School Meals Ltd", companyNumber: "05518203", kind: "employment", details: "Area manager", startedOn: "2012-04-01", endedOn: "2017-08-31", declaredOn: "2017-10-02" },
                { id: "INT-1406", organisation: "Eastside Food Bank", companyNumber: null, kind: "voluntary", details: "Trustee", startedOn: "2020-11-01", endedOn: null, declaredOn: "2020-11-19" },
            ],
        },
        "P-2207": {
            lastReviewedOn: "2025-12-09",
            interests: [
                { id: "INT-1522", organisation: "Tablewright Catering Ltd", companyNumber: null, kind: "family", details: "My husband is the regional operations manager", startedOn: "2021-06-01", endedOn: null, declaredOn: "2021-09-13" },
            ],
        },
        "P-2276": {
            lastReviewedOn: "2026-02-03",
            interests: [
                { id: "INT-1688", organisation: "Adeyemi Lettings Ltd", companyNumber: "11520377", kind: "directorship", details: "Family company that rents out two flats", startedOn: "2018-08-21", endedOn: null, declaredOn: "2022-01-17" },
            ],
        },
        "P-2314": {
            lastReviewedOn: "2025-12-02",
            interests: [
                { id: "INT-1790", organisation: "Fenwick Leisure Trust", companyNumber: "06002248", kind: "directorship", details: "Unpaid board member", startedOn: "2016-03-01", endedOn: "2022-03-31", declaredOn: "2023-01-11" },
                { id: "INT-1791", organisation: "Harvest Row Foods plc", companyNumber: "04417729", kind: "consultancy", details: "Paid advice on their finance system, about four days a month", startedOn: "2023-02-01", endedOn: "2024-11-30", declaredOn: "2025-01-08" },
            ],
        },
        "P-2451": {
            lastReviewedOn: "2026-01-29",
            interests: [
                { id: "INT-1804", organisation: "Vattenridge Energy plc", companyNumber: "01773920", kind: "shareholding", details: "Around 1,200 shares", startedOn: "2019-05-15", endedOn: null, declaredOn: "2024-02-06" },
            ],
        },
        "P-2533": {
            lastReviewedOn: "2025-11-24",
            interests: [
                { id: "INT-1811", organisation: "St Aidan's Primary School", companyNumber: null, kind: "voluntary", details: "Parent governor", startedOn: "2024-09-01", endedOn: null, declaredOn: "2024-09-12" },
            ],
        },
        "P-2612": { lastReviewedOn: "2025-12-15", interests: [] },
    };
    return {
        searchTenders({ query } = {}) {
            const words = (query || "").toLowerCase().split(/\s+/).filter(w => w !== "");
            const found = tenders.filter(t => words.every(w => t.title.toLowerCase().indexOf(w) >= 0));
            return { tenders: found.map(t => ({ id: t.id, title: t.title, department: t.department, stage: t.stage, bidDeadline: t.bidDeadline, openingAt: t.openingAt })) };
        },
        getTender({ tenderId }) {
            const tender = tenders.find(t => t.id === tenderId);
            if (!tender) throw new Error("Unknown tender: " + tenderId);
            return tender;
        },
        getDeclaredInterests({ personId }) {
            const entry = register[personId];
            if (!entry) throw new Error("Unknown person: " + personId);
            return { personId, lastReviewedOn: entry.lastReviewedOn, interests: entry.interests };
        },
    };
}
