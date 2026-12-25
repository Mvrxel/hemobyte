(now) => {
    const projects = [
        { id: "cp_7Q2M", code: "24-017", name: "Dalton Hall Roof Replacement", status: "construction", projectManager: "Renee Thibault", contractor: "Maritime Roofing & Sheet Metal", budget: { construction: 1840000, fees: 156000, contingency: 185000 }, startDate: "2026-05-04", plannedCompletion: "2026-10-30" },
        { id: "cp_7R9A", code: "25-003", name: "Dalton Hall Lecture Theatre Refresh", status: "planning", projectManager: "Graham Poole", contractor: null, budget: { construction: 620000, fees: 71000, contingency: 60000 }, startDate: "2027-05-03", plannedCompletion: "2027-08-20" },
        { id: "cp_6K1D", code: "23-041", name: "Killam Library Entrance and Ramp", status: "complete", projectManager: "Renee Thibault", contractor: "Bluenose Builders", budget: { construction: 410000, fees: 38000, contingency: 45000 }, startDate: "2025-04-14", plannedCompletion: "2025-08-29" },
        { id: "cp_7T5X", code: "25-011", name: "Chemistry Building Fume Hoods", status: "construction", projectManager: "Anil Kapoor", contractor: "Scotia Mechanical", budget: { construction: 2275000, fees: 240000, contingency: 230000 }, startDate: "2026-02-16", plannedCompletion: "2026-12-18" },
    ];
    const orders = {
        cp_7Q2M: [
            ["CO-01", "Replace rotten decking on the north slope", "site_condition", 18420.5, "approved", "2026-05-19", "2026-05-26"],
            ["CO-02", "Four additional roof drains", "design_change", 7915, "approved", "2026-05-28", "2026-06-04"],
            ["CO-03", "Copper instead of steel flashing", "client_request", 31200, "rejected", "2026-06-02", "2026-06-11"],
            ["CO-04", "Asbestos removal in the vent shaft", "site_condition", 26780.25, "approved", "2026-06-15", "2026-06-17"],
            ["CO-05", "Longer crane permit", "regulatory", 4350, "approved", "2026-06-22", "2026-06-30"],
            ["CO-06", "Leave out walkway pads on the east wing", "design_change", -6240, "approved", "2026-07-03", "2026-07-09"],
            ["CO-07", "Weather protection over the main stairs", "site_condition", 12660, "submitted", "2026-07-20", null],
            ["CO-08", "Repair of skylight curbs", "site_condition", 9875.75, "approved", "2026-07-21", "2026-07-29"],
            ["CO-09", "Thicker insulation on the south slope", "client_request", 22300, "withdrawn", "2026-07-27", null],
            ["CO-10", "Lightning protection to the current code", "regulatory", 14108.4, "approved", "2026-08-04", "2026-08-12"],
            ["CO-11", "Weekend work before the start of term", "client_request", 8500, "submitted", "2026-08-13", null],
            ["CO-12", "Masonry repair at the parapet", "site_condition", 19365, "approved", "2026-08-14", "2026-08-20"],
            ["CO-13", "Safety rail at the roof hatch", "regulatory", 5200, "draft", "2026-08-24", null],
        ],
        cp_7R9A: [],
        cp_6K1D: [
            ["CO-01", "Heated ramp surface", "client_request", 21500, "approved", "2025-05-06", "2025-05-14"],
            ["CO-02", "Move of a gas line", "site_condition", 13240, "approved", "2025-06-10", "2025-06-12"],
        ],
        cp_7T5X: [
            ["CO-01", "Larger exhaust fans", "design_change", 48900, "approved", "2026-03-11", "2026-03-24"],
            ["CO-02", "Temporary lab space", "client_request", 36000, "submitted", "2026-08-18", null],
        ],
    };
    return {
        searchProjects({ query }) {
            const words = query.toLowerCase().split(" ").filter(w => w !== "");
            return { projects: projects.filter(p => words.every(w => p.name.toLowerCase().indexOf(w) >= 0)) };
        },
        listChangeOrders({ projectId }) {
            if (!orders[projectId]) throw new Error("Unknown project: " + projectId);
            return {
                changeOrders: orders[projectId].map(([number, title, reason, amount, status, raisedOn, decidedOn]) =>
                    ({ number, projectId, title, reason, amount, status, raisedOn, decidedOn })),
            };
        },
    };
}
