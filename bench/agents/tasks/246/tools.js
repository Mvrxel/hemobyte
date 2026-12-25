(now) => {
    const templateTask = (title, role, offsetDays, estimatedMinutes) => ({
        title: title, role: role, offsetDays: offsetDays, estimatedMinutes: estimatedMinutes,
    });
    const templates = [
        {
            id: "tpl_episode",
            name: "Episode checklist",
            updatedAt: "2025-11-20T14:06:00Z",
            tasks: [
                templateTask("Confirm the recording slot with {guest}", "producer", -21, 15),
                templateTask("Research and list of questions", "host", -19, 180),
                templateTask("Send prep notes and do a sound check with {guest}", "producer", -16, 45),
                templateTask("Record the interview with {guest}", "host", -14, 90),
                templateTask("Back up the raw audio", "editor", -14, 15),
                templateTask("Rough cut", "editor", -11, 240),
                templateTask("Listen through the rough cut and note changes", "host", -9, 75),
                templateTask("Final mix", "editor", -6, 180),
                templateTask("Write the show notes and collect the links", "writer", -5, 90),
                templateTask("Cover picture for \"{title}\"", "designer", -5, 60),
                templateTask("Check the transcript", "writer", -3, 60),
                templateTask("Upload the episode and set the release time", "producer", -1, 30),
                templateTask("Announce \"{title}\" and send the newsletter", "social", 0, 45),
                templateTask("Send {guest} the link and a thank-you", "producer", 1, 10),
                templateTask("Note down the first-week numbers", "social", 7, null),
            ],
        },
        {
            id: "tpl_live",
            name: "Live show checklist",
            updatedAt: "2025-08-04T09:31:00Z",
            tasks: [
                templateTask("Book the venue", "producer", -90, 120),
                templateTask("Open the ticket sale", "social", -45, 30),
                templateTask("Sound check", "editor", 0, 60),
            ],
        },
    ];
    const team = [
        { id: "tm_11", name: "Marnie Quill", email: "marnie@tidelines.example", roles: ["host"], active: true },
        { id: "tm_12", name: "Dev Anand", email: "dev@tidelines.example", roles: ["producer", "social"], active: true },
        { id: "tm_13", name: "Kath Brandt", email: "kath@tidelines.example", roles: ["editor"], active: false },
        { id: "tm_15", name: "Oona Reilly", email: "oona@tidelines.example", roles: ["writer"], active: true },
        { id: "tm_16", name: "Sam Whitlock", email: "sam@tidelines.example", roles: ["designer"], active: true },
        { id: "tm_18", name: "Luis Ortega", email: "luis@tidelines.example", roles: ["editor"], active: true },
    ];
    const projects = [
        { id: "pr_247", name: "47 – Salt on the wind", releaseDate: "2026-01-15", status: "active", taskCount: 15 },
        { id: "pr_246", name: "46 – A year without a harbour", releaseDate: "2026-01-01", status: "active", taskCount: 15 },
        { id: "pr_245", name: "45 – The bell buoy", releaseDate: "2025-12-18", status: "done", taskCount: 15 },
        { id: "pr_244", name: "44 – Letters from Fair Isle", releaseDate: "2025-12-04", status: "done", taskCount: 14 },
        { id: "pr_239", name: "Live in Whitby", releaseDate: "2025-11-08", status: "done", taskCount: 11 },
    ];
    let nextTask = 9120;
    return {
        listTemplates() {
            return templates.map(t => ({ id: t.id, name: t.name, taskCount: t.tasks.length, updatedAt: t.updatedAt }));
        },
        getTemplate({ id }) {
            const found = templates.find(t => t.id === id);
            if (!found) throw new Error("Checklist not found: " + id);
            return { id: found.id, name: found.name, tasks: found.tasks };
        },
        listTeam() {
            return team;
        },
        listProjects({ status }) {
            return projects.filter(p => !status || p.status === status).map(p => Object.assign({}, p));
        },
        createProject({ name, releaseDate }) {
            if (!name) throw new Error("The project needs a name");
            if (projects.some(p => p.name === name)) throw new Error("There is already a project named " + name);
            const project = { id: "pr_" + (243 + projects.length), name: name, releaseDate: releaseDate || null, status: "active", taskCount: 0 };
            projects.unshift(project);
            return Object.assign({}, project);
        },
        createTasks({ projectId, tasks }) {
            const project = projects.find(p => p.id === projectId);
            if (!project) throw new Error("Project not found: " + projectId);
            if (tasks.length > 10) throw new Error("At most 10 tasks per call");
            tasks.forEach(t => {
                if (!t.title) throw new Error("Every task needs a title");
                if (t.assigneeId && !team.some(m => m.id === t.assigneeId && m.active)) throw new Error("Cannot assign tasks to " + t.assigneeId);
                if (t.dueDate && !/^\d{4}-\d{2}-\d{2}$/.test(t.dueDate)) throw new Error("Not a day: " + t.dueDate);
            });
            const taskIds = tasks.map(() => "tk_" + nextTask++);
            project.taskCount += tasks.length;
            return { taskIds: taskIds };
        },
    };
}
