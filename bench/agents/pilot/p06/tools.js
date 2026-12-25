(now) => {
    const projects = [
        { id: "prj_21", name: "Mill Lane loft conversion", client: "Mr and Mrs Hargreaves", address: "8 Mill Lane, Otley", manager: "Dan Whitworth", status: "running", startOn: "2026-03-09", dueOn: "2026-04-10" },
        { id: "prj_22", name: "Bridge Street café", client: "Rosa Lombardi", address: "41 Bridge Street, Ilkley", manager: "Karen Tetley", status: "running", startOn: "2026-03-02", dueOn: "2026-04-24" },
        { id: "prj_23", name: "St Anne's parish hall roof", client: "Parish of St Anne", address: "Church Road, Burley", manager: "Dan Whitworth", status: "planned", startOn: "2026-04-07", dueOn: "2026-04-30" }
    ];

    // id, projectId, title, assignee, startOn, endOn, workingDays, status, dependsOn
    const tasks = [
        ["tsk_301", "prj_22", "Take out the old counter and floor", "Site team", "2026-03-02", "2026-03-06", 5, "done", []],
        ["tsk_302", "prj_22", "Pipes for sink and coffee machine", "Aire Valley Plumbing", "2026-03-09", "2026-03-11", 3, "done", ["tsk_301"]],
        ["tsk_303", "prj_22", "Cables and sockets", "Moorside Electrical", "2026-03-09", "2026-03-12", 4, "in_progress", ["tsk_301"]],
        ["tsk_304", "prj_22", "Plaster the walls", "Site team", "2026-03-13", "2026-03-18", 4, "todo", ["tsk_302", "tsk_303"]],
        ["tsk_305", "prj_22", "Floor tiles delivered", "Pennine Tiles", "2026-03-19", "2026-03-19", 1, "todo", []],
        ["tsk_306", "prj_22", "Lay the floor tiles", "Marek Nowak", "2026-03-20", "2026-03-25", 4, "todo", ["tsk_304", "tsk_305"]],
        ["tsk_307", "prj_22", "Paint walls and ceiling", "Site team", "2026-03-19", "2026-03-23", 3, "todo", ["tsk_304"]],
        ["tsk_308", "prj_22", "Fit counter and shelving", "Beckside Joinery", "2026-03-26", "2026-03-30", 3, "todo", ["tsk_306", "tsk_307"]],
        ["tsk_309", "prj_22", "Connect sink and coffee machine", "Aire Valley Plumbing", "2026-03-31", "2026-04-01", 2, "todo", ["tsk_302", "tsk_308"]],
        ["tsk_310", "prj_22", "Lights and final electrics", "Moorside Electrical", "2026-03-31", "2026-04-02", 3, "todo", ["tsk_307", "tsk_308"]],
        ["tsk_311", "prj_22", "Make the shop sign", "Wharfe Signs", "2026-03-16", "2026-03-27", 10, "todo", []],
        ["tsk_312", "prj_22", "Put up the shop sign", "Wharfe Signs", "2026-03-30", "2026-03-30", 1, "todo", ["tsk_311"]],
        ["tsk_313", "prj_22", "Tables and chairs delivered", "Contract Seating Leeds", "2026-04-09", "2026-04-09", 1, "todo", []],
        ["tsk_314", "prj_22", "Deep clean", "Sparkle & Co", "2026-04-07", "2026-04-08", 2, "todo", ["tsk_309", "tsk_310"]],
        ["tsk_315", "prj_22", "Set up tables and chairs", "Site team", "2026-04-10", "2026-04-10", 1, "todo", ["tsk_313", "tsk_314"]],
        ["tsk_316", "prj_22", "Fire and hygiene inspection", "Karen Tetley", "2026-04-14", "2026-04-14", 1, "todo", ["tsk_315"]],
        ["tsk_317", "prj_22", "Staff training", "Rosa Lombardi", "2026-04-13", "2026-04-14", 2, "todo", ["tsk_315"]],
        ["tsk_318", "prj_22", "Opening day", "Rosa Lombardi", "2026-04-17", "2026-04-17", 1, "todo", ["tsk_312", "tsk_316", "tsk_317"]],
        ["tsk_319", "prj_22", "Print menus and price boards", "Rosa Lombardi", "2026-04-07", "2026-04-09", 3, "todo", []],
        ["tsk_320", "prj_22", "Permit for tables outside", "Karen Tetley", "2026-03-02", "2026-04-10", 28, "in_progress", []],
        ["tsk_401", "prj_21", "Board and insulate the loft", "Site team 2", "2026-03-09", "2026-03-18", 8, "in_progress", []],
        ["tsk_402", "prj_21", "Fit the roof windows", "Site team 2", "2026-03-19", "2026-03-20", 2, "todo", ["tsk_401"]],
        ["tsk_403", "prj_21", "Plaster the loft rooms", "Site team 2", "2026-03-23", "2026-03-27", 5, "todo", ["tsk_402"]],
        ["tsk_404", "prj_21", "Fit the bathroom", "Aire Valley Plumbing", "2026-03-30", "2026-04-02", 4, "todo", ["tsk_403"]],
        ["tsk_501", "prj_23", "Put up the scaffolding", "Dales Scaffolding", "2026-04-07", "2026-04-08", 2, "todo", []],
        ["tsk_502", "prj_23", "Replace slates on the north side", "Site team 2", "2026-04-09", "2026-04-17", 7, "todo", ["tsk_501"]],
        ["tsk_503", "prj_23", "Take down the scaffolding", "Dales Scaffolding", "2026-04-20", "2026-04-20", 1, "todo", ["tsk_502"]]
    ].map(([id, projectId, title, assignee, startOn, endOn, workingDays, status, dependsOn]) => ({
        id, projectId, title, assignee, status, startOn, endOn, workingDays, dependsOn
    }));

    const comments = [];

    const findTask = (taskId) => {
        const task = tasks.find(t => t.id === taskId);
        if (!task) throw new Error("Task not found: " + taskId);
        return task;
    };

    const checkDay = (name, value) => {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new Error(name + " must be a day as YYYY-MM-DD");
    };

    return {
        listProjects() {
            return { projects: projects };
        },
        listTasks({ projectId }) {
            if (!projects.some(p => p.id === projectId)) throw new Error("Project not found: " + projectId);
            return { tasks: tasks.filter(t => t.projectId === projectId).map(t => Object.assign({}, t)) };
        },
        getWorkCalendar() {
            return {
                workDays: ["monday", "tuesday", "wednesday", "thursday", "friday"],
                holidays: [
                    { date: "2026-01-01", name: "New Year's Day" },
                    { date: "2026-04-03", name: "Good Friday" },
                    { date: "2026-04-06", name: "Easter Monday" },
                    { date: "2026-05-04", name: "Early May bank holiday" },
                    { date: "2026-05-25", name: "Spring bank holiday" },
                    { date: "2026-08-31", name: "Summer bank holiday" },
                    { date: "2026-12-25", name: "Christmas Day" },
                    { date: "2026-12-28", name: "Boxing Day (substitute day)" }
                ]
            };
        },
        updateTask({ taskId, startOn, endOn, status }) {
            const task = findTask(taskId);
            const newStart = startOn === undefined ? task.startOn : startOn;
            const newEnd = endOn === undefined ? task.endOn : endOn;
            checkDay("startOn", newStart);
            checkDay("endOn", newEnd);
            if (newEnd < newStart) throw new Error("A task cannot end before it starts");
            task.startOn = newStart;
            task.endOn = newEnd;
            if (status !== undefined) task.status = status;
            return Object.assign({}, task);
        },
        addComment({ taskId, text }) {
            findTask(taskId);
            if (!text) throw new Error("The comment is empty");
            const comment = { id: "com_" + (881 + comments.length), taskId: taskId, text: text };
            comments.push(comment);
            return comment;
        }
    };
}
