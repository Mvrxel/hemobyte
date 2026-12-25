(now) => {
    const days = ["2026-05-30", "2026-05-31"];
    for (let d = 1; d <= 15; d++) days.push("2026-06-" + (d < 10 ? "0" + d : d));

    const pushHours = ["08", "11", "14", "17"];
    const jobs = [
        { name: "lint", hours: pushHours, seconds: 70, every: 28, at: 3 },
        { name: "unit-tests", hours: pushHours, seconds: 260, every: 11, at: 4 },
        { name: "integration-tests", hours: pushHours, seconds: 840, every: 5, at: 2 },
        { name: "build-image", hours: pushHours, seconds: 390, every: 19, at: 8 },
        { name: "browser-tests", hours: ["08", "14"], seconds: 1320, every: 4, at: 1 },
        { name: "security-scan", hours: ["02"], seconds: 610, every: 7, at: 6 },
    ];
    const branches = ["feature/checkout-v2", "fix/login-timeout", "chore/update-deps", "feature/csv-export"];
    const commitOf = (number) => (20000000 + number * 3000017).toString(16);

    const runs = [];
    days.forEach((day, d) => {
        // Main: number 0 of each job is its first run on 1 June.
        jobs.forEach((job, j) => {
            job.hours.forEach((hour, k) => {
                const startedAt = day + "T" + hour + ":0" + (j + 1) + ":00Z";
                if (startedAt > "2026-06-15T08:10:00Z") return;
                const number = (d - 2) * job.hours.length + k;
                let status = "success";
                if (number % 14 === 5) status = "cancelled";
                else if (number % job.every === job.at) status = "failed";
                if (startedAt > "2026-06-15T08:00:00Z") status = "running";
                let durationSeconds = job.seconds + (d * 7 + k * 5) % 30;
                if (status === "cancelled") durationSeconds = 25;
                if (status === "running") durationSeconds = null;
                runs.push({
                    id: "",
                    job: job.name,
                    branch: "main",
                    commit: commitOf(d * 4 + pushHours.indexOf(hour)),
                    trigger: job.name === "security-scan" ? "schedule" : "push",
                    status,
                    startedAt,
                    durationSeconds,
                });
            });
        });
        // One pull request a day from 1 to 14 June.
        if (d < 2 || d > 15) return;
        jobs.slice(0, 3).forEach((job, j) => {
            runs.push({
                id: "",
                job: job.name,
                branch: branches[d % branches.length],
                commit: commitOf(d + 66),
                trigger: "pull_request",
                status: (d + j) % 3 === 0 ? "failed" : "success",
                startedAt: day + "T10:3" + j + ":00Z",
                durationSeconds: job.seconds + d,
            });
        });
    });
    runs.sort((a, b) => a.startedAt < b.startedAt ? -1 : 1);
    runs.forEach((run, i) => { run.id = "run_" + (48210 + i); });
    runs.reverse();

    return {
        listJobRuns({ branch, job, status, from, to, page = 1 } = {}) {
            const found = runs.filter(r =>
                (!branch || r.branch === branch) &&
                (!job || r.job === job) &&
                (!status || r.status === status) &&
                (!from || r.startedAt.slice(0, 19) >= from.slice(0, 19)) &&
                (!to || r.startedAt.slice(0, 19) < to.slice(0, 19)));
            return {
                runs: found.slice((page - 1) * 100, page * 100),
                totalCount: found.length,
                nextPage: page * 100 < found.length ? page + 1 : null,
            };
        },
    };
}
