(now) => {
    const fenwick = { id: "cl_41", name: "Fenwick & Hale" };
    const projects = [
        { id: "prj_302", name: "Reception redesign", client: { id: "cl_36", name: "Marlowe Dental" }, status: "completed", startDate: "2026-06-08", dueDate: "2026-09-25" },
        { id: "prj_318", name: "Showroom refit", client: fenwick, status: "active", startDate: "2026-10-26", dueDate: "2026-12-11" },
        { id: "prj_325", name: "Warehouse lighting", client: fenwick, status: "active", startDate: "2026-11-02", dueDate: null },
        { id: "prj_331", name: "Café fit-out", client: { id: "cl_44", name: "Tern & Co" }, status: "planned", startDate: "2027-01-11", dueDate: "2027-03-19" },
    ];
    const members = {
        prj_302: [
            { userId: "usr_11", name: "Nadia Osei", role: "Project lead", hourlyRate: 90 },
            { userId: "usr_14", name: "Callum Reid", role: "Designer", hourlyRate: 70 },
        ],
        prj_318: [
            { userId: "usr_11", name: "Nadia Osei", role: "Project lead", hourlyRate: 95 },
            { userId: "usr_14", name: "Callum Reid", role: "Designer", hourlyRate: 72 },
            { userId: "usr_17", name: "Beth Lonsdale", role: "Site manager", hourlyRate: 68 },
            { userId: "usr_22", name: "Owen Pryce", role: "Junior designer", hourlyRate: 45 },
        ],
        prj_325: [
            { userId: "usr_14", name: "Callum Reid", role: "Designer", hourlyRate: 75 },
            { userId: "usr_17", name: "Beth Lonsdale", role: "Site manager", hourlyRate: 70 },
            { userId: "usr_22", name: "Owen Pryce", role: "Junior designer", hourlyRate: 45 },
        ],
        prj_331: [],
    };
    const entries = [
        ["prj_318", "2026-10-28", "usr_11", 60, true, "Contract and scope"],
        ["prj_318", "2026-10-29", "usr_14", 180, true, "Floor plan v1"],
        ["prj_318", "2026-10-30", "usr_22", 120, true, "Site photos"],
        ["prj_318", "2026-11-02", "usr_11", 90, true, "Kick-off with client"],
        ["prj_318", "2026-11-02", "usr_14", 90, true, "Kick-off with client"],
        ["prj_318", "2026-11-03", "usr_14", 240, true, "Floor plan v2"],
        ["prj_318", "2026-11-03", "usr_22", 180, true, "Measuring up"],
        ["prj_318", "2026-11-04", "usr_14", 300, true, "Floor plan v2"],
        ["prj_325", "2026-11-04", "usr_17", 240, true, "Survey of the old lights"],
        ["prj_318", "2026-11-05", "usr_11", 60, true, "Supplier quotes"],
        ["prj_318", "2026-11-05", "usr_22", 240, true, "3D model"],
        ["prj_318", "2026-11-06", "usr_14", 180, true, "Display wall drawings"],
        ["prj_318", "2026-11-06", "usr_22", 240, true, "3D model"],
        ["prj_318", "2026-11-09", "usr_14", 210, true, "Display wall drawings"],
        ["prj_318", "2026-11-09", "usr_22", 120, false, "Training: drawing software"],
        ["prj_318", "2026-11-10", "usr_11", 120, true, "Progress meeting on site"],
        ["prj_318", "2026-11-10", "usr_17", 120, true, "Progress meeting on site"],
        ["prj_318", "2026-11-11", "usr_14", 150, true, "Material samples"],
        ["prj_318", "2026-11-11", "usr_17", 360, true, "Old fittings out"],
        ["prj_318", "2026-11-12", "usr_11", 45, false, "Internal planning"],
        ["prj_318", "2026-11-12", "usr_17", 420, true, "Old fittings out"],
        ["prj_318", "2026-11-12", "usr_22", 150, true, "Samples pick-up"],
        ["prj_318", "2026-11-13", "usr_14", 60, false, null],
        ["prj_325", "2026-11-13", "usr_14", 180, true, "First lighting plan"],
        ["prj_318", "2026-11-16", "usr_17", 390, true, "Electrics with contractor"],
        ["prj_325", "2026-11-16", "usr_22", 120, true, "Count of fittings"],
        ["prj_318", "2026-11-17", "usr_11", 75, true, "Change request: window display"],
        ["prj_318", "2026-11-17", "usr_14", 75, true, "Change request: window display"],
        ["prj_318", "2026-11-17", "usr_17", 240, true, "Electrics with contractor"],
        ["prj_318", "2026-11-18", "usr_14", 240, true, "Window display drawings"],
        ["prj_318", "2026-11-18", "usr_22", 210, true, "3D model update"],
        ["prj_318", "2026-11-19", "usr_17", 450, true, "Flooring"],
        ["prj_318", "2026-11-20", "usr_17", 450, true, "Flooring"],
        ["prj_318", "2026-11-23", "usr_17", 60, false, "Van service"],
        ["prj_318", "2026-11-24", "usr_11", 120, true, "Progress meeting on site"],
        ["prj_318", "2026-11-24", "usr_17", 120, true, "Progress meeting on site"],
        ["prj_318", "2026-11-25", "usr_14", 120, true, "Final drawings"],
        ["prj_318", "2026-11-25", "usr_22", 90, true, "Final drawings"],
        ["prj_318", "2026-11-26", "usr_17", 300, true, "Display walls up"],
        ["prj_318", "2026-11-27", "usr_11", 30, false, "Invoice prep"],
        ["prj_318", "2026-11-30", "usr_17", 180, true, "Snagging list"],
        ["prj_318", "2026-12-01", "usr_17", 120, true, "Snagging repairs"],
    ].map(([projectId, date, userId, minutes, billable, note], i) => ({
        id: "te_" + (5201 + i), projectId, userId, date, minutes, billable, note,
    }));
    const expenses = [
        { id: "exp_901", projectId: "prj_318", date: "2026-10-29", description: "Sample boards", supplier: "Calder Timber", amount: 64.00, billable: true },
        { id: "exp_907", projectId: "prj_318", date: "2026-11-03", description: "Parking", supplier: null, amount: 31.50, billable: true },
        { id: "exp_909", projectId: "prj_325", date: "2026-11-04", description: "Ladder hire", supplier: "HireStation", amount: 54.00, billable: true },
        { id: "exp_911", projectId: "prj_318", date: "2026-11-11", description: "Skip hire", supplier: "Bramley Waste", amount: 285.00, billable: true },
        { id: "exp_914", projectId: "prj_318", date: "2026-11-12", description: "Team lunch", supplier: "The Copper Kettle", amount: 47.80, billable: false },
        { id: "exp_918", projectId: "prj_318", date: "2026-11-16", description: "Cable and fittings", supplier: "Edmonds Electrical", amount: 412.36, billable: true },
        { id: "exp_921", projectId: "prj_318", date: "2026-11-19", description: "Floor adhesive", supplier: "Trade Floors Direct", amount: 138.64, billable: true },
        { id: "exp_925", projectId: "prj_318", date: "2026-11-25", description: "Large-format prints", supplier: "PrintHouse", amount: 57.50, billable: true },
        { id: "exp_930", projectId: "prj_318", date: "2026-12-01", description: "Builders' clean", supplier: "Sparkle & Sons", amount: 120.00, billable: true },
    ];
    const check = projectId => {
        if (!projects.some(p => p.id === projectId)) throw new Error("Project not found: " + projectId);
    };
    return {
        searchProjects({ query }) {
            const words = query.toLowerCase().split(" ").filter(w => w.length > 1);
            return {
                projects: projects.filter(p => {
                    const text = (p.name + " " + p.client.name).toLowerCase();
                    return words.every(w => text.indexOf(w) >= 0);
                }),
            };
        },
        listProjectMembers({ projectId }) {
            check(projectId);
            return { members: members[projectId] };
        },
        listTimeEntries({ projectId, from, to, page = 1 }) {
            check(projectId);
            const found = entries.filter(e => e.projectId === projectId && (!from || e.date >= from) && (!to || e.date <= to));
            return { entries: found.slice((page - 1) * 20, page * 20), nextPage: page * 20 < found.length ? page + 1 : null };
        },
        listProjectExpenses({ projectId }) {
            check(projectId);
            return { expenses: expenses.filter(e => e.projectId === projectId) };
        },
    };
}
