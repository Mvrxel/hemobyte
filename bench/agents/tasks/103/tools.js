(now) => {
    const two = (n) => (n < 10 ? "0" + n : "" + n);
    // Minutes since the start of 1 April 2026, UTC
    const iso = (minutes) => {
        const day = Math.floor(minutes / 1440);
        const rest = minutes - day * 1440;
        return "2026-04-" + two(day + 1) + "T" + two(Math.floor(rest / 60)) + ":" + two(rest % 60) + ":00Z";
    };
    const weekdays = ["Wednesday", "Thursday", "Friday", "Saturday", "Sunday", "Monday", "Tuesday"];
    const workdays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

    // name, days, start hour and minute in UTC, length in minutes
    const jobs = [
        ["Virus scan", weekdays, 4, 30, 45],
        ["X-ray archive sync", ["Wednesday"], 11, 30, 45],
        ["Mail archive", workdays, 16, 30, 40],
        ["Patient files backup", workdays, 19, 0, 170],
        ["Weekly full backup", ["Saturday"], 15, 0, 300],
        ["Database cleanup", ["Sunday"], 2, 0, 60]
    ];
    const runs = [];
    for (let day = 14; day <= 27; day++) {
        const weekday = weekdays[(day - 1) % 7];
        jobs.forEach((job, j) => {
            if (job[1].indexOf(weekday) === -1) return;
            const start = (day - 1) * 1440 + job[2] * 60 + job[3];
            runs.push({ id: "run-" + day + "-" + (j + 1), jobName: job[0], startsAt: iso(start), expectedMinutes: job[4], end: iso(start + job[4]) });
        });
    }
    runs.sort((a, b) => (a.startsAt < b.startsAt ? -1 : a.startsAt > b.startsAt ? 1 : 0));

    const sessions = [
        { id: "rs-771", bookedBy: "Steuerbüro Lang", purpose: "Payroll for March", startsAt: "2026-04-14T14:00:00Z", endsAt: "2026-04-14T15:30:00Z", status: "confirmed" },
        { id: "rs-774", bookedBy: "Steuerbüro Lang", purpose: "Quarterly figures", startsAt: "2026-04-15T14:00:00Z", endsAt: "2026-04-15T15:45:00Z", status: "confirmed" },
        { id: "rs-775", bookedBy: "Mag. Eva Pichler", purpose: "Reports from home", startsAt: "2026-04-17T14:30:00Z", endsAt: "2026-04-17T16:00:00Z", status: "confirmed" },
        { id: "rs-778", bookedBy: "Mag. Eva Pichler", purpose: "Reports from home", startsAt: "2026-04-18T11:00:00Z", endsAt: "2026-04-18T12:30:00Z", status: "confirmed" },
        { id: "rs-779", bookedBy: "MedSoft Support", purpose: "Update of the appointment book", startsAt: "2026-04-18T12:30:00Z", endsAt: "2026-04-18T14:00:00Z", status: "cancelled" },
        { id: "rs-781", bookedBy: "MedSoft Support", purpose: "Update of the appointment book", startsAt: "2026-04-19T08:00:00Z", endsAt: "2026-04-19T09:30:00Z", status: "confirmed" },
        { id: "rs-784", bookedBy: "Mag. Eva Pichler", purpose: null, startsAt: "2026-04-22T13:00:00Z", endsAt: "2026-04-22T15:00:00Z", status: "confirmed" }
    ];

    const checkUtc = (value, field) => {
        if (typeof value !== "string" || value.length < 20 || value.charAt(value.length - 1) !== "Z") {
            throw new Error(field + " must be a date and time in UTC, such as 2026-04-01T06:00:00Z");
        }
        return value.slice(0, 19);
    };

    return {
        getOpeningHours() {
            return {
                timeZone: "Europe/Vienna",
                week: [
                    { weekday: "Monday", opens: "08:00", closes: "18:30" },
                    { weekday: "Tuesday", opens: "08:00", closes: "18:30" },
                    { weekday: "Wednesday", opens: "08:00", closes: "13:00" },
                    { weekday: "Thursday", opens: "08:00", closes: "18:30" },
                    { weekday: "Friday", opens: "08:00", closes: "16:00" },
                    { weekday: "Saturday", opens: "09:00", closes: "12:00" },
                    { weekday: "Sunday", opens: null, closes: null }
                ],
                closedOn: [
                    { date: "2026-05-01", reason: "Public holiday" },
                    { date: "2026-05-14", reason: "Public holiday" },
                    { date: "2026-05-15", reason: "Long weekend" }
                ]
            };
        },
        listPlannedRuns({ from, to }) {
            const start = checkUtc(from, "from");
            const end = checkUtc(to, "to");
            return {
                runs: runs
                    .filter((r) => r.end.slice(0, 19) > start && r.startsAt.slice(0, 19) < end)
                    .map((r) => ({ id: r.id, jobName: r.jobName, startsAt: r.startsAt, expectedMinutes: r.expectedMinutes }))
            };
        },
        listRemoteSessions({ from, to }) {
            const start = checkUtc(from, "from");
            const end = checkUtc(to, "to");
            return { sessions: sessions.filter((s) => s.endsAt.slice(0, 19) > start && s.startsAt.slice(0, 19) < end) };
        }
    };
}
