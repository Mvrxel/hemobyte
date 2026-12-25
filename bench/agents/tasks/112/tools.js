(now) => {
    const rows = [
        ["NH-0612", "Oskar Brandt", "Lab Technician", "Materials Testing", "2026-08-17", "office", "S-2041", "S-1107", "confirmed", 38.5],
        ["NH-0618", "Marta Lindqvist", "Research Coordinator", "Grants Office", "2026-09-01", "office", "S-1873", "S-1107", "confirmed", 38.5],
        ["NH-0620", "Jonas Keller", "Software Developer", "Digital Services", "2026-09-01", "remote", "S-2210", "S-1119", "confirmed", 38.5],
        ["NH-0621", "Aylin Demir", "Payroll Clerk", "Finance", "2026-09-01", "office", "S-1654", "S-1107", "confirmed", 30],
        ["NH-0623", "Tobias Reuter", "Electrician", "Building Services", "2026-09-01", "office", "S-1932", "S-1119", "withdrawn", 38.5],
        ["NH-0624", "Katarzyna Zielinska", "Data Steward", "Research Data", "2026-09-01", "remote", null, "S-1119", "confirmed", 38.5],
        ["NH-0627", "Felix Hartmann", "Procurement Officer", "Finance", "2026-09-01", "office", "S-1654", "S-1107", "confirmed", 38.5],
        ["NH-0628", "Chiara Romano", "Postdoctoral Researcher", "Photonics", "2026-09-01", "office", null, "S-1107", "confirmed", 38.5],
        ["NH-0630", "Henrik Voss", "Safety Officer", "Building Services", "2026-09-01", "office", "S-1932", "S-1119", "confirmed", 20],
        ["NH-0633", "Leonie Fuchs", "Press Officer", "Communications", "2026-09-15", "office", "S-2077", "S-1107", "confirmed", 38.5],
        ["NH-0635", "Samuel Adeyemi", "Doctoral Researcher", "Photonics", "2026-10-01", "office", "S-1790", "S-1107", "confirmed", 25],
    ];
    const newHires = rows.map(([id, fullName, jobTitle, department, startsOn, workplace, managerId, hrPartnerId, status, weeklyHours]) =>
        ({ id, fullName, jobTitle, department, startsOn, workplace, managerId, hrPartnerId, status, weeklyHours }));
    const item = (id, title, responsible, teamId, dueInDays, appliesTo) => ({ id, title, responsible, teamId, dueInDays, appliesTo });
    const checklists = [
        {
            id: "CL-01", name: "Standard onboarding", updatedOn: "2026-05-11",
            items: [
                item("CL-01-1", "Order laptop and phone", "team", "T-IT", -14, "everyone"),
                item("CL-01-2", "Ship equipment to home address", "team", "T-IT", -5, "remote_only"),
                item("CL-01-3", "Set up user account and mailbox", "team", "T-IT", -3, "everyone"),
                item("CL-01-4", "Prepare desk and door key", "team", "T-FAC", -2, "office_only"),
                item("CL-01-5", "Send welcome letter with plan for the first week", "manager", null, -10, "everyone"),
                item("CL-01-6", "Welcome talk and introduction to the team", "manager", null, 0, "everyone"),
                item("CL-01-7", "Tour of the building and fire exits", "team", "T-FAC", 1, "office_only"),
                item("CL-01-8", "Check payroll and pension papers", "hr_partner", null, 5, "everyone"),
                item("CL-01-9", "Talk after the first month", "manager", null, 30, "everyone"),
                item("CL-01-10", "Midway review of the probation period", "hr_partner", null, 90, "everyone"),
            ],
        },
        {
            id: "CL-02", name: "Onboarding of student assistants", updatedOn: "2025-10-02",
            items: [
                item("CL-02-1", "Set up user account", "team", "T-IT", -3, "everyone"),
                item("CL-02-2", "Collect enrolment certificate", "hr_partner", null, 0, "everyone"),
                item("CL-02-3", "Introduction to the team", "manager", null, 0, "everyone"),
            ],
        },
        {
            id: "CL-03", name: "Leaving the institute", updatedOn: "2026-02-20",
            items: [
                item("CL-03-1", "Exit interview", "hr_partner", null, -7, "everyone"),
                item("CL-03-2", "Collect equipment and keys", "team", "T-FAC", 0, "office_only"),
                item("CL-03-3", "Close user account", "team", "T-IT", 1, "everyone"),
            ],
        },
    ];
    const assignees = ["T-IT", "T-FAC", "S-1107", "S-1119", "S-1654", "S-1790", "S-1873", "S-1932", "S-2041", "S-2077", "S-2210"];
    const tasks = [];
    return {
        listNewHires({ startsFrom, startsTo }) {
            return { newHires: newHires.filter(h => h.startsOn >= startsFrom && h.startsOn <= startsTo) };
        },
        listChecklists() {
            return { checklists: checklists.map(c => ({ id: c.id, name: c.name, itemCount: c.items.length, updatedOn: c.updatedOn })) };
        },
        getChecklist({ checklistId }) {
            const checklist = checklists.find(c => c.id === checklistId);
            if (!checklist) throw new Error("Checklist not found: " + checklistId);
            return { id: checklist.id, name: checklist.name, items: checklist.items };
        },
        createTask({ newHireId, title, assigneeId, dueOn }) {
            if (!newHires.some(h => h.id === newHireId)) throw new Error("New hire not found: " + newHireId);
            if (assignees.indexOf(assigneeId) < 0) throw new Error("Assignee not found: " + assigneeId);
            if (!title) throw new Error("title is required");
            if (!/^\d{4}-\d{2}-\d{2}$/.test(dueOn)) throw new Error("dueOn must be YYYY-MM-DD");
            const task = { id: "TSK-" + (88401 + tasks.length), newHireId, title, assigneeId, dueOn, status: "open" };
            tasks.push(task);
            return { ...task };
        },
    };
}
