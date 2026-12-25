(now) => {
    const rows = [
        ["family-calendar", 58, "production", "ready", "main", "9e41c07", "New month view", "2026-02-15T07:52:31Z", 48],
        ["family-calendar", 57, "production", "error", "main", "51b7aa2", "New month view", "2026-02-15T07:41:09Z", 19],
        ["family-calendar", 56, "preview", "ready", "month-view", "c80d3f6", "Month view: bigger day numbers", "2026-02-14T21:17:40Z", 46],
        ["family-calendar", 55, "preview", "ready", "month-view", "07fe915", "Month view, first try", "2026-02-14T16:03:22Z", 47],
        ["recipe-box", 23, "production", "ready", "main", "e2290bd", "Add grandma's plum cake", "2026-02-13T17:25:48Z", 31],
        ["family-calendar", 54, "production", "cancelled", "main", "3a6c18e", "Show school holidays", "2026-02-12T18:30:12Z", 7],
        ["family-calendar", 53, "production", "error", "main", "3a6c18e", "Show school holidays", "2026-02-12T18:22:57Z", 22],
        ["family-calendar", 52, "production", "ready", "main", "b94f7d1", "Colours for each of us", "2026-02-08T19:46:55Z", 45],
        ["family-calendar", 51, "preview", "ready", "colours", "6d02e8b", "Try colours per person", "2026-02-08T15:10:03Z", 44],
        ["recipe-box", 22, "production", "ready", "main", "48c1f3a", "Search by ingredient", "2026-02-07T20:02:16Z", 33],
        ["family-calendar", 50, "production", "ready", "main", "f17b260", "Birthdays repeat every year", "2026-01-31T10:34:41Z", 43],
        ["allotment-diary", 9, "production", "ready", "main", "20ad9c4", "Seed list for 2026", "2026-01-25T14:48:30Z", 26],
        ["family-calendar", 49, "production", "ready", "main", "8c3e5a7", "Fix time of swimming lessons", "2026-01-22T20:11:19Z", 42],
        ["recipe-box", 21, "production", "error", "main", "d6b0471", "Search by ingredient", "2026-01-18T19:27:05Z", 12],
        ["family-calendar", 48, "production", "ready", "main", "1f9d7e3", "Start the week on Monday", "2026-01-11T09:55:38Z", 44],
        ["family-calendar", 47, "production", "ready", "main", "a5722c9", "Calendar for 2026", "2026-01-01T13:08:14Z", 41],
        ["allotment-diary", 8, "production", "ready", "main", "7be8f50", "Photos of the new shed", "2025-11-16T15:39:52Z", 29],
    ];
    const deployments = rows.map(r => ({
        id: "dpl_" + r[5] + r[1],
        project: r[0],
        version: r[1],
        target: r[2],
        status: r[3],
        branch: r[4],
        commitId: r[5],
        commitMessage: r[6],
        createdAt: r[7],
        buildSeconds: r[8],
        url: r[2] === "production" ? "https://" + r[0] + ".hollins.example" : "https://" + r[0] + "-" + r[5] + ".preview.example",
    }));
    return {
        listDeployments({ project, limit = 20 }) {
            const found = deployments.filter(d => d.project === project);
            if (found.length === 0) throw new Error("Project not found: " + project);
            return { deployments: found.slice(0, Math.min(limit, 100)) };
        },
    };
}
