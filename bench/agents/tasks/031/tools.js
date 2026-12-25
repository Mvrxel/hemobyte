(now) => {
    const repos = [
        { name: "admin", description: "Back office for orders and stock", archived: false, defaultBranch: "main" },
        { name: "handbook", description: "How we work", archived: false, defaultBranch: "main" },
        { name: "mobile-app", description: "Customer app for both phone systems", archived: false, defaultBranch: "main" },
        { name: "old-theme", description: null, archived: true, defaultBranch: "master" },
        { name: "print-service", description: "Label printing on the warehouse PCs", archived: false, defaultBranch: "main" },
        { name: "storefront", description: "The web shop", archived: false, defaultBranch: "main" },
    ];
    const people = ["agnieszka", "tom", "ravi"];
    const pad = n => (n < 10 ? "0" : "") + n;
    // Day 0 is Tuesday 20 January 2026, day 41 is Monday 2 March 2026.
    const dayText = d => d < 12 ? "2026-01-" + pad(20 + d) : d < 40 ? "2026-02-" + pad(d - 11) : "2026-03-" + pad(d - 39);
    const runs = [];
    const add = (repo, workflow, runner, count, shortest, spread) => {
        for (let i = 0; i < count; i++) {
            let d = (i * 5 + shortest) % 42;
            if (d % 7 === 4 || d % 7 === 5) d -= 2;
            const hour = d === 41 ? 7 : 7 + (i * 5) % 12;
            const cancelled = i % 23 === 7;
            const seconds = shortest + (i * i * 37 + i * 11) % spread;
            runs.push({
                repo,
                workflow,
                runner,
                startedAt: dayText(d) + "T" + pad(hour) + ":" + pad(i * 17 % 60) + ":" + pad(i * 23 % 60) + "Z",
                durationSeconds: cancelled ? Math.floor(seconds / 3) : seconds,
                conclusion: cancelled ? "cancelled" : i % 9 === 4 ? "failure" : "success",
                triggeredBy: people[(i + count) % 3],
            });
        }
    };
    add("storefront", "Test and deploy", "linux", 163, 212, 190);
    add("admin", "Test and deploy", "linux", 58, 128, 95);
    add("mobile-app", "Android build", "linux", 37, 344, 160);
    add("mobile-app", "iOS build", "macos", 16, 431, 170);
    add("print-service", "Build installer", "windows", 24, 275, 120);
    add("handbook", "Publish", "linux", 19, 34, 40);
    runs.push({ repo: "print-service", workflow: "Build installer", runner: "windows", startedAt: "2026-02-28T23:41:12Z", durationSeconds: 1507, conclusion: "failure", triggeredBy: "tom" });
    runs.push({ repo: "storefront", workflow: "Test and deploy", runner: "linux", startedAt: "2026-03-02T08:11:45Z", durationSeconds: null, conclusion: null, triggeredBy: "ravi" });
    runs.sort((a, b) => a.startedAt < b.startedAt ? -1 : a.startedAt > b.startedAt ? 1 : 0);
    for (let i = 0; i < runs.length; i++) runs[i] = { id: 7410233 + i * 38, ...runs[i] };
    runs.reverse();
    return {
        listRepos() {
            return { repos };
        },
        listBuildRuns({ repo, page = 1 }) {
            if (!repos.some(r => r.name === repo)) throw new Error("Repo not found: " + repo);
            const found = runs.filter(r => r.repo === repo);
            return {
                runs: found.slice((page - 1) * 100, page * 100),
                totalCount: found.length,
                nextPage: page * 100 < found.length ? page + 1 : null,
            };
        },
        getPlan() {
            return { name: "Team", includedMinutes: 3000, minuteFactor: { linux: 1, windows: 2, macos: 10 }, pricePerExtraMinuteUsd: 0.008 };
        },
    };
}
