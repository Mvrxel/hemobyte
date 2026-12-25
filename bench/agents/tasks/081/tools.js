(now) => {
    const people = [
        { id: "u-1012", name: "Johan Ekström", email: "johan.ekstrom@regionhalsa.example", team: "Digital Services", title: "Project manager" },
        { id: "u-1023", name: "Aisha Rahman", email: "aisha.rahman@regionhalsa.example", team: "Digital Services", title: "Business analyst" },
        { id: "u-1035", name: "Peter Nyberg", email: "peter.nyberg@regionhalsa.example", team: "Workplace IT", title: "Service manager" },
        { id: "u-1041", name: "Marta Lindqvist", email: "marta.lindqvist@regionhalsa.example", team: "Digital Services", title: "Project manager" },
        { id: "u-1052", name: "Elin Sandberg", email: "elin.sandberg@regionhalsa.example", team: "HR Development", title: "Project coordinator" },
        { id: "u-1064", name: "Karim Haddad", email: "karim.haddad@regionhalsa.example", team: "Digital Services", title: "Project coordinator" },
        { id: "u-1077", name: "Marta Lindholm", email: "marta.lindholm@regionhalsa.example", team: "Finance", title: "Controller" },
        { id: "u-1089", name: "Sofia Wallin", email: "sofia.wallin@regionhalsa.example", team: "Digital Services", title: "Head of project office" },
    ];
    const projects = [
        { id: "P-301", name: "New patient portal", leadId: "u-1012", deputyId: "u-1023", status: "active", startDate: "2025-09-01", endDate: "2026-12-18" },
        { id: "P-304", name: "Vaccination booking", leadId: "u-1041", deputyId: "u-1064", status: "active", startDate: "2026-01-12", endDate: "2026-09-30" },
        { id: "P-307", name: "Archive digitisation", leadId: "u-1041", deputyId: null, status: "active", startDate: "2025-03-03", endDate: null },
        { id: "P-311", name: "Ward tablets", leadId: "u-1012", deputyId: "u-1035", status: "active", startDate: "2026-02-02", endDate: "2026-11-27" },
        { id: "P-315", name: "Staff onboarding app", leadId: "u-1089", deputyId: "u-1052", status: "active", startDate: "2026-03-16", endDate: "2026-10-30" },
        { id: "P-318", name: "Emergency call centre move", leadId: "u-1041", deputyId: "u-1023", status: "active", startDate: "2025-11-10", endDate: "2026-08-31" },
        { id: "P-322", name: "Lab results interface", leadId: "u-1012", deputyId: null, status: "active", startDate: "2026-04-07", endDate: "2027-01-29" },
        { id: "P-326", name: "Cyber security audit", leadId: "u-1041", deputyId: "u-1064", status: "closing", startDate: "2025-10-06", endDate: "2026-06-30" },
    ];
    const titles = [
        "Update the risk register", "Book rooms for the user tests", "Collect feedback from the wards", "Write the monthly status report",
        "Agree the support hours with IT", "Check the supplier's invoice", "Prepare the steering group slides", "Order test devices",
        "Review the privacy assessment", "Plan the training dates", "Translate the quick guide", "Get sign-off for the test results",
        "Clean up the contact list", "Describe the fallback procedure", "Ask legal about the contract extension", "Close the open test findings",
        "Set up the access rights", "Draft the staff newsletter item", "Compare the two hosting offers", "Update the project plan",
        "Arrange the site visit", "Document the interface fields", "Invite the union representatives", "Archive the workshop notes",
        "Check the accessibility report",
    ];
    const others = ["u-1012", "u-1023", "u-1035", "u-1052", null, "u-1064"];
    const statuses = ["todo", "in_progress", "done", "todo", "blocked", "done", "in_progress", "cancelled", "todo", "todo"];
    const priorities = ["normal", "normal", "high", "low", "normal"];
    const dueDates = ["2026-06-12", "2026-05-22", null, "2026-06-30", "2026-07-15", "2026-06-05", "2026-08-21"];

    const tasks = [];
    for (let i = 0; i < 150; i++) {
        tasks.push({
            id: "T-" + (4100 + i * 3),
            title: titles[(i * 12 + Math.floor(i / 11)) % titles.length],
            projectId: projects[(i * 5 + Math.floor(i / 8)) % projects.length].id,
            assigneeId: i % 3 === 0 ? "u-1041" : others[(i + Math.floor(i / 6)) % others.length],
            status: statuses[(i * 7 + Math.floor(i / 5)) % statuses.length],
            priority: priorities[i % priorities.length],
            dueDate: dueDates[(i * 3) % dueDates.length],
        });
    }

    let writeCalls = 0;
    let comments = 0;
    const checkBusy = () => {
        writeCalls++;
        if (writeCalls % 13 === 6) throw new Error("503 Service Unavailable");
    };
    const findTask = (taskId) => {
        const task = tasks.filter(t => t.id === taskId)[0];
        if (!task) throw new Error("404 Task not found: " + taskId);
        return task;
    };

    return {
        findPeople({ name }) {
            const text = name.toLowerCase();
            return { people: people.filter(p => p.name.toLowerCase().indexOf(text) >= 0) };
        },
        listTasks({ assigneeId, projectId, status, page = 1 }) {
            const found = tasks.filter(t =>
                (!assigneeId || t.assigneeId === assigneeId) &&
                (!projectId || t.projectId === projectId) &&
                (!status || t.status === status));
            return {
                tasks: found.slice((page - 1) * 25, page * 25).map(t => ({ ...t })),
                page,
                totalPages: Math.ceil(found.length / 25),
                totalTasks: found.length,
            };
        },
        getProject({ projectId }) {
            const project = projects.filter(p => p.id === projectId)[0];
            if (!project) throw new Error("404 Project not found: " + projectId);
            return { ...project };
        },
        updateTask({ taskId, assigneeId, status, priority, dueDate }) {
            checkBusy();
            const task = findTask(taskId);
            if (assigneeId && !people.some(p => p.id === assigneeId)) throw new Error("400 Unknown person: " + assigneeId);
            if (assigneeId !== undefined) task.assigneeId = assigneeId;
            if (status !== undefined) task.status = status;
            if (priority !== undefined) task.priority = priority;
            if (dueDate !== undefined) task.dueDate = dueDate;
            return { ...task };
        },
        addComment({ taskId, text }) {
            checkBusy();
            findTask(taskId);
            if (!text) throw new Error("400 The comment is empty");
            comments++;
            return { commentId: "C-" + (90210 + comments), taskId };
        },
    };
}
