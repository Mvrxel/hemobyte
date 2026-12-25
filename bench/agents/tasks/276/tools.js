(now) => {
    const people = [
        { id: "per-1", name: "Annika Berg", email: "annika@wortwerk.example", languages: ["sv", "en", "de"] },
        { id: "per-2", name: "Jonas Reuter", email: "jonas@wortwerk.example", languages: ["de", "en", "fr"] },
        { id: "per-3", name: "Mira Hoffmann", email: "mira@wortwerk.example", languages: ["de", "en", "it"] },
        { id: "per-4", name: "Pavel Dusek", email: "pavel@wortwerk.example", languages: ["cs", "de", "en"] },
        { id: "per-5", name: "Chiara Conti", email: "chiara@wortwerk.example", languages: ["it", "de"] },
    ];
    const projects = [
        { id: "prj-31", name: "Ski resort website", client: "Bergbahn Tauern", deadline: "2026-12-22", text: "website texts", pair: "DE-EN" },
        { id: "prj-32", name: "Infusion pump manual", client: "Keller Medical", deadline: "2026-12-18", text: "manual", pair: "DE-EN" },
        { id: "prj-33", name: "Autumn catalogue", client: "Nordlicht Lampen", deadline: "2026-11-25", text: "catalogue", pair: "SV-DE" },
        { id: "prj-34", name: "Supply contracts", client: "Huber Logistik", deadline: "2026-12-18", text: "contract", pair: "DE-FR" },
        { id: "prj-35", name: "Patient leaflets", client: "Keller Medical", deadline: "2027-01-22", text: "leaflet", pair: "EN-DE" },
        { id: "prj-36", name: "Cookbook", client: "Verlag am Markt", deadline: "2027-02-26", text: "cookbook chapter", pair: "IT-DE" },
        { id: "prj-37", name: "Audio guide", client: "Stadtmuseum Linden", deadline: null, text: "audio guide", pair: "DE-EN" },
    ];
    const steps = ["Translate", "Revise", "Proofread"];
    const assignees = ["per-2", "per-3", "per-2", "per-1", "per-4", "per-2", "per-5", "per-3", "per-2", null, "per-4"];
    const dueDays = ["2026-11-30", "2026-12-02", "2026-12-04", "2026-12-08", null, "2026-12-11", "2026-12-16", "2026-12-18"];
    const tasks = [];
    for (let i = 0; i < 96; i++) {
        const project = projects[(i * 3 + Math.floor(i / 7)) % 7];
        let status = "todo";
        if (i < 30 || project.id === "prj-33") status = i % 9 === 4 ? "cancelled" : "done";
        else if (i % 4 === 1) status = "in_progress";
        else if (i % 13 === 0) status = "done";
        const closed = status === "done" || status === "cancelled";
        tasks.push({
            id: "T-" + (1200 + i),
            title: steps[i % 3] + " " + project.text + " " + (1 + Math.floor(i / 7)) + ", " + project.pair,
            projectId: project.id,
            assigneeId: assignees[i % 11],
            status: status,
            dueOn: closed ? "2026-11-" + (10 + i % 14) : dueDays[i % 8],
            words: 400 + (i * 370) % 2600,
        });
    }
    let comments = 0;
    const findTask = id => {
        const task = tasks.find(t => t.id === id);
        if (!task) throw new Error("Task not found: " + id);
        return task;
    };
    return {
        listPeople() {
            return people;
        },
        listProjects({ client }) {
            return projects.filter(p => !client || p.client === client)
                .map(p => ({ id: p.id, name: p.name, client: p.client, deadline: p.deadline }));
        },
        listTasks({ assigneeId, projectId, open, page = 1 }) {
            const found = tasks.filter(t =>
                (!assigneeId || t.assigneeId === assigneeId) &&
                (!projectId || t.projectId === projectId) &&
                (open === undefined || open === (t.status === "todo" || t.status === "in_progress")));
            return {
                tasks: found.slice((page - 1) * 12, page * 12).map(t => Object.assign({}, t)),
                total: found.length,
                nextPage: page * 12 < found.length ? page + 1 : null,
            };
        },
        updateTask({ id, assigneeId, status, dueOn }) {
            const task = findTask(id);
            if (assigneeId && !people.some(p => p.id === assigneeId)) throw new Error("Person not found: " + assigneeId);
            if (assigneeId !== undefined) task.assigneeId = assigneeId;
            if (status !== undefined) task.status = status;
            if (dueOn !== undefined) task.dueOn = dueOn;
            return Object.assign({}, task);
        },
        addComment({ taskId, text }) {
            findTask(taskId);
            if (!text) throw new Error("The comment is empty");
            comments++;
            return { id: "C-" + (580 + comments), taskId: taskId, text: text };
        },
    };
}
