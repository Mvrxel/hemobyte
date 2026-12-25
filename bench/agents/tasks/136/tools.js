(now) => {
    const teams = [
        { id: "tm_01", name: "Billing", costCentre: "4410" },
        { id: "tm_02", name: "Customer Portal", costCentre: "4420" },
        { id: "tm_03", name: "Field Operations", costCentre: "4520" },
        { id: "tm_04", name: "Metering", costCentre: "4530" },
        { id: "tm_05", name: "Network Control", costCentre: "4610" },
        { id: "tm_06", name: "Data Office", costCentre: "4700" },
    ];
    // path, team, usual duration in seconds, how often it fails
    const projectRows = [
        ["billing/invoice-printing", "tm_01", 1980, 3],
        ["billing/direct-debits", "tm_01", 840, 1],
        ["billing/tariff-calculator", "tm_01", 420, 2],
        ["portal/web", "tm_02", 1260, 8],
        ["portal/mobile-app", "tm_02", 2700, 9],
        ["portal/moving-home", "tm_02", 600, 3],
        ["field/work-orders", "tm_03", 960, 4],
        ["field/van-tracker", "tm_03", 540, 2],
        ["metering/meter-readings", "tm_04", 780, 2],
        ["metering/smart-meter-gateway", "tm_04", 2340, 6],
        ["network/leak-alerts", "tm_05", 1150, 1],
        ["network/pump-schedules", "tm_05", 3300, 3],
        ["data/regulator-reports", "tm_06", 300, 5],
    ];
    const projects = projectRows.map((p, i) => ({
        id: "prj_" + (210 + i * 3),
        path: p[0],
        teamId: p[1],
        visibility: i % 4 === 2 ? "private" : "internal",
    }));
    const two = n => (n < 10 ? "0" : "") + n;
    const order = [0, 3, 1, 8, 0, 5, 10, 2, 9, 3, 6, 11, 4, 9, 0, 12, 1, 7, 3, 5];
    const branches = ["main", "main", "develop", "hotfix", "release/2026.11"];
    const triggers = ["push", "merge_request", "push", "merge_request", "push"];
    const runs = [];
    let n = 0;
    // Day 0 is Sunday, 25 October 2026; the last one is 2 December.
    for (let d = 0; d <= 38; d++) {
        const day = d < 7 ? "2026-10-" + two(25 + d) : d < 37 ? "2026-11-" + two(d - 6) : "2026-12-" + two(d - 36);
        const weekend = d % 7 === 0 || d % 7 === 6;
        for (let k = 0; k < (weekend ? 3 : 13); k++) {
            const minutes = weekend ? 125 + k * 90 : 405 + k * 43 + (d * 7) % 20;
            const p = order[(n * 7 + d) % 20];
            const chance = (n * 29 + d * 11) % 31;
            const status = chance < 2 ? "cancelled" : chance < 2 + projectRows[p][3] ? "failed" : "success";
            const full = projectRows[p][2] + ((n * 53) % 17) * 20;
            runs.push({
                id: "run_" + (77120 + n),
                projectId: projects[p].id,
                branch: weekend ? "main" : branches[(n * 3 + d) % 5],
                trigger: weekend ? "schedule" : triggers[(n * 3 + d) % 5],
                status,
                startedAt: day + "T" + two((minutes - minutes % 60) / 60) + ":" + two(minutes % 60) + ":" + two((n * 13) % 60) + "Z",
                durationSeconds: status === "cancelled" ? 60 + (n % 9) * 25 : status === "failed" ? full - 200 : full,
            });
            n++;
        }
    }
    runs.reverse();
    return {
        listTeams() {
            return { teams };
        },
        listProjects({ teamId }) {
            return { projects: projects.filter(p => !teamId || p.teamId === teamId) };
        },
        listPipelineRuns({ startedFrom, startedBefore, projectId, page = 1 }) {
            const found = runs.filter(r =>
                (!startedFrom || r.startedAt >= startedFrom) &&
                (!startedBefore || r.startedAt < startedBefore) &&
                (!projectId || r.projectId === projectId));
            return { runs: found.slice((page - 1) * 100, page * 100), nextPage: page * 100 < found.length ? page + 1 : null };
        },
    };
}
