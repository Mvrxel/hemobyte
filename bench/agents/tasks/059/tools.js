(now) => {
    const projects = [
        { id: "prj_harbor", name: "Harbor View Middle School HVAC Replacement", schoolCode: "HVM", phase: "closeout", approvedBudgetCents: 185000000, boardApprovalDate: "2024-03-12", projectManager: "Alan Whitaker" },
        { id: "prj_elm", name: "Elm Street Elementary School Renovation", schoolCode: "ELM", phase: "construction", approvedBudgetCents: 420000000, boardApprovalDate: "2025-05-20", projectManager: "Denise Kowalczyk" },
        { id: "prj_lincoln", name: "Lincoln High School Gymnasium", schoolCode: "LHS", phase: "construction", approvedBudgetCents: 960000000, boardApprovalDate: "2025-02-11", projectManager: "Alan Whitaker" },
        { id: "prj_depot", name: "Bus Depot Electric Charging", schoolCode: null, phase: "planning", approvedBudgetCents: 73000000, boardApprovalDate: null, projectManager: "Renee Baptiste" },
        { id: "prj_cedar", name: "Cedar Grove Elementary Playground", schoolCode: "CGE", phase: "closed", approvedBudgetCents: 31000000, boardApprovalDate: "2023-09-19", projectManager: "Denise Kowalczyk" },
    ];
    // id, project, number, vendor, scope, status, signed on, original value in cents, retainage
    const contracts = [
        ["con_301", "prj_elm", "ELM-001", "Pruitt Vance Architects", "Design and construction administration", "signed", "2025-06-16", 31850000, 0],
        ["con_302", "prj_elm", "ELM-002", "TerraCheck Environmental", "Asbestos survey and air monitoring", "signed", "2025-06-30", 4275000, 0],
        ["con_303", "prj_elm", "ELM-003", "Tri-County Abatement Inc.", "Asbestos and lead removal", "signed", "2025-07-08", 21460000, 5],
        ["con_304", "prj_elm", "ELM-004", "Dunmore General Contractors", "General construction", "signed", "2025-08-25", 164900000, 10],
        ["con_305", "prj_elm", "ELM-005", "Keystone Mechanical LLC", "Heating and ventilation", "signed", "2025-09-03", 58720000, 10],
        ["con_306", "prj_elm", "ELM-006", "Brightline Electric Co.", "Electrical and fire alarm", "signed", "2025-09-03", 41385000, 10],
        ["con_307", "prj_elm", "ELM-007", "Rooftek Midwest", "Roof replacement, east wing", "cancelled", null, 19900000, 10],
        ["con_308", "prj_elm", "ELM-008", "Overmyer Roofing", "Roof replacement, east wing", "signed", "2025-10-14", 18235000, 10],
        ["con_309", "prj_elm", "ELM-009", "Accessible Lifts of Ohio", "Passenger elevator", "signed", "2025-11-05", 12690000, 10],
        ["con_310", "prj_elm", "ELM-010", "Hartwell Testing Labs", "Concrete and steel inspections", "signed", "2025-11-12", 2840000, 0],
        ["con_311", "prj_elm", "ELM-011", "Clearpath Data Cabling", "Network cabling and wireless access points", "signed", "2026-02-02", 9615050, 5],
        ["con_312", "prj_elm", "ELM-012", "Maple Kitchens Commercial", "Kitchen equipment", "out_for_signature", null, 14350000, 5],
        ["con_313", "prj_elm", "ELM-013", "Greenfield Site Works", "Parking lot and drainage", "draft", null, 17800000, 10],
        ["con_201", "prj_harbor", "HVM-001", "Keystone Mechanical LLC", "Rooftop units and controls", "signed", "2024-05-06", 142300000, 10],
        ["con_202", "prj_harbor", "HVM-002", "Brightline Electric Co.", "Electrical feeds", "signed", "2024-05-21", 21950000, 10],
        ["con_401", "prj_lincoln", "LHS-001", "Studio Ferrante", "Architecture and engineering", "signed", "2025-03-17", 71500000, 0],
        ["con_402", "prj_lincoln", "LHS-002", "Dunmore General Contractors", "General construction", "signed", "2025-09-29", 688000000, 10],
        ["con_403", "prj_lincoln", "LHS-003", "Courtside Floors Inc.", "Sports flooring", "out_for_signature", null, 26400000, 10],
        ["con_101", "prj_cedar", "CGE-001", "PlayWorks Surfaces", "Playground equipment and surfacing", "signed", "2023-10-23", 28760000, 5],
    ].map(r => ({ id: r[0], projectId: r[1], number: r[2], vendor: r[3], scope: r[4], status: r[5], signedOn: r[6], originalValueCents: r[7], retainagePercent: r[8] }));
    // contract, number, description, amount in cents, status, submitted, decided
    const changeOrders = [
        ["con_301", 1, "Extra design work for the library ceiling", 1840000, "approved", "2025-10-20", "2025-11-04"],
        ["con_303", 1, "Additional pipe insulation found in the crawl space", 3215000, "approved", "2025-07-29", "2025-08-05"],
        ["con_303", 2, "Weekend work", 680000, "rejected", "2025-08-11", "2025-08-13"],
        ["con_304", 1, "Replace rotten floor joists in rooms 104 to 108", 4762500, "approved", "2025-10-07", "2025-10-21"],
        ["con_304", 2, "Reuse existing classroom doors instead of new ones", -2130000, "approved", "2025-11-18", "2025-12-02"],
        ["con_304", 3, "Upgrade of lobby floor to terrazzo", 5890000, "rejected", "2025-12-09", "2026-01-13"],
        ["con_304", 4, "Lintels above the north windows", 1978425, "approved", "2026-01-27", "2026-02-10"],
        ["con_304", 5, "Delay costs, January cold spell", 2650000, "proposed", "2026-04-06", null],
        ["con_305", 1, "Larger exhaust fan for the kitchen", 896000, "approved", "2026-01-15", "2026-02-10"],
        ["con_305", 2, "Humidity sensors in all classrooms", 1420000, "proposed", "2026-04-14", null],
        ["con_306", 1, "Remove spare circuits in the west wing", -745000, "approved", "2025-12-11", "2026-01-13"],
        ["con_306", 2, "Emergency lighting in the stairwells", 1133275, "approved", "2026-03-03", "2026-03-24"],
        ["con_308", 1, "Replace wet roof insulation, 2,100 sq ft", 1596000, "approved", "2025-11-24", "2025-12-02"],
        ["con_201", 1, "Crane for two extra days", 740000, "approved", "2024-07-15", "2024-07-23"],
        ["con_402", 1, "Rock removal under the foundations", 11860000, "approved", "2025-12-01", "2025-12-16"],
        ["con_402", 2, "Additional bleacher section", 7400000, "proposed", "2026-03-30", null],
    ].map(r => ({ id: "co_" + r[0].slice(4) + "_" + r[1], contractId: r[0], number: r[1], description: r[2], amountCents: r[3], status: r[4], submittedOn: r[5], decidedOn: r[6] }));
    return {
        listProjects() {
            return { projects };
        },
        listContracts({ projectId }) {
            if (!projects.some(p => p.id === projectId)) throw new Error("Unknown project: " + projectId);
            return { contracts: contracts.filter(c => c.projectId === projectId) };
        },
        listChangeOrders({ contractId }) {
            if (!contracts.some(c => c.id === contractId)) throw new Error("Unknown contract: " + contractId);
            return { changeOrders: changeOrders.filter(o => o.contractId === contractId) };
        },
    };
}
