(now) => {
    const projects = [
        { id: "p-aldous", name: "Aldous, flat at Marine Parade", clientName: "Mrs Judith Aldous", clientEmail: "judith.aldous@example.com", address: "Flat 3, 14 Marine Parade", status: "active" },
        { id: "p-corder", name: "Corder & Finch, waiting room", clientName: "Simon Corder", clientEmail: "simon@corderfinch.example", address: "2 Bank Street", status: "active" },
        { id: "p-hallam", name: "Hallam, nursery", clientName: "Bryony Hallam", clientEmail: "bryony.hallam@example.net", address: "29 Fern Hill", status: "finished" },
        { id: "p-yates", name: "Yates, holiday cottage", clientName: "Leon Yates", clientEmail: "leon.yates@example.org", address: "Gull Cottage, Harbour Road", status: "enquiry" },
    ];
    const task = (number, projectId, title, status, plannedFor, completedAt, visibility, question) => ({
        id: "t-" + number, projectId: projectId, title: title, status: status, plannedFor: plannedFor,
        completedAt: completedAt, visibility: visibility, question: question,
    });
    const tasks = [
        task(610, "p-aldous", "Measure all rooms", "done", "2026-04-21", "2026-04-21T15:10:00Z", "client", null),
        task(611, "p-aldous", "Agree the mood board", "done", "2026-04-30", "2026-04-30T10:25:00Z", "client", null),
        task(612, "p-aldous", "Order the sofa", "done", "2026-05-12", "2026-05-13T09:40:00Z", "client", null),
        task(613, "p-aldous", "Strip the old wallpaper in the hall", "done", "2026-05-14", "2026-05-15T16:05:00Z", "client", null),
        task(614, "p-aldous", "Fill and sand the walls in the living room", "done", "2026-05-18", "2026-05-19T15:30:00Z", "client", null),
        task(615, "p-aldous", "Paint the living room, two coats", "done", "2026-05-20", "2026-05-21T16:45:00Z", "client", null),
        task(616, "p-aldous", "Order the curtain fabric", "done", "2026-05-19", "2026-05-18T11:20:00Z", "client", null),
        task(617, "p-aldous", "Argue with the paint shop about the wrong tins", "done", "2026-05-19", "2026-05-19T09:15:00Z", "internal", null),
        task(618, "p-aldous", "Hang the wallpaper in the hall", "in_progress", "2026-05-26", null, "client", null),
        task(619, "p-aldous", "Electrician fits the wall lights", "todo", "2026-05-27", null, "client", null),
        task(620, "p-aldous", "Chase the electrician for his invoice", "todo", "2026-05-28", null, "internal", null),
        task(621, "p-aldous", "Carpet fitter measures the bedroom", "todo", "2026-05-29", null, "client", null),
        task(622, "p-aldous", "Sofa delivery", "todo", "2026-06-09", null, "client", null),
        task(623, "p-aldous", "Bedroom carpet", "waiting_for_client", null, null, "client", "Wool in oatmeal or the cheaper mix in stone?"),
        task(624, "p-aldous", "Bookshelves in the alcove", "waiting_for_client", null, null, "client", "Should the shelves go up to the ceiling or stop at the picture rail?"),
        task(625, "p-aldous", "Raise the design fee for the extra room", "waiting_for_client", null, null, "internal", "Is she fine with 350 more for the study?"),
        task(626, "p-aldous", "Hang the pictures", "todo", null, null, "client", null),
        task(627, "p-aldous", "Final walk through the flat", "todo", "2026-06-19", null, "client", null),
        task(640, "p-corder", "Show three chairs to the partners", "done", "2026-05-20", "2026-05-20T13:00:00Z", "client", null),
        task(641, "p-corder", "Order the reception desk", "waiting_for_client", null, null, "client", "Walnut or painted front?"),
        task(642, "p-corder", "Fit the blinds", "todo", "2026-05-28", null, "client", null),
        task(650, "p-hallam", "Paint the mural", "done", "2026-03-11", "2026-03-12T14:35:00Z", "client", null),
        task(660, "p-yates", "First visit to the cottage", "todo", "2026-06-03", null, "client", null),
    ];
    return {
        listProjects({ status }) {
            return projects.filter(p => !status || p.status === status);
        },
        listTasks({ projectId }) {
            if (!projects.some(p => p.id === projectId)) throw new Error("There is no project " + projectId);
            return tasks.filter(t => t.projectId === projectId);
        },
    };
}
