(now) => {
    const contacts = {
        "Pensions": ["Annika Lindqvist", "+46 8 555 0141"],
        "Family benefits": ["Yusuf Demir", "+46 8 555 0152"],
        "Housing benefits": ["Karin Ekström", "+46 8 555 0158"],
        "Registers": ["Oskar Nyberg", "+46 8 555 0117"],
        "Payments": ["Helena Sjögren", "+46 8 555 0133"],
        "Letters": ["Peter Wallin", "+46 8 555 0176"],
        "Data warehouse": ["Leila Haddad", "+46 8 555 0189"],
    };

    // id, name, system, team, due by, waits for
    const jobs = [
        ["REG-010", "Address changes import", "REGISTER", "Registers", "09:00", []],
        ["REG-020", "Population register import", "REGISTER", "Registers", "10:00", []],
        ["REG-030", "Employer register import", "REGISTER", "Registers", "11:00", []],
        ["REG-040", "Income data from tax agency", "REGISTER", "Registers", "09:30", []],
        ["PEN-010", "New pension cases", "PENSION", "Pensions", "07:30", []],
        ["PEN-020", "Deaths and terminations", "PENSION", "Pensions", "07:30", []],
        ["PEN-030", "Index adjustment check", "PENSION", "Pensions", "07:45", []],
        ["PEN-050", "Monthly pension amounts", "PENSION", "Pensions", "07:45", ["PEN-010", "PEN-020"]],
        ["PEN-060", "Pension payment file", "PENSION", "Payments", "08:30", ["PEN-050"]],
        ["PEN-070", "Foreign pension reconciliation", "PENSION", "Pensions", "12:00", []],
        ["FAM-010", "Child allowance new cases", "FAMILY", "Family benefits", "08:00", []],
        ["FAM-020", "Child allowance amounts", "FAMILY", "Family benefits", "08:15", ["FAM-010"]],
        ["FAM-030", "Child allowance payment file", "FAMILY", "Payments", "08:30", ["FAM-020"]],
        ["FAM-040", "Parental leave days", "FAMILY", "Family benefits", "09:00", []],
        ["FAM-050", "Parental leave payment file", "FAMILY", "Payments", "09:30", ["FAM-040"]],
        ["HOU-010", "Rent changes import", "HOUSING", "Housing benefits", "11:00", []],
        ["HOU-040", "Housing benefit recalculation", "HOUSING", "Housing benefits", "12:00", ["HOU-010"]],
        ["HOU-050", "Repayment claims", "HOUSING", "Housing benefits", "13:00", []],
        ["PAY-010", "Returned payments", "PAYMENT", "Payments", "08:00", []],
        ["PAY-020", "Account number check", "PAYMENT", "Payments", "08:00", []],
        ["PAY-030", "Bank statement import", "PAYMENT", "Payments", "07:15", []],
        ["LET-010", "Letters pensions", "LETTERS", "Letters", "10:30", []],
        ["LET-020", "Letters family benefits", "LETTERS", "Letters", "10:30", []],
        ["LET-030", "Letters housing benefits", "LETTERS", "Letters", "13:30", []],
        ["LET-040", "Digital mailbox delivery", "LETTERS", "Letters", "11:00", []],
        ["DWH-010", "Warehouse load pensions", "WAREHOUSE", "Data warehouse", "14:00", []],
        ["DWH-020", "Warehouse load family", "WAREHOUSE", "Data warehouse", "14:00", []],
        ["DWH-030", "Warehouse load housing", "WAREHOUSE", "Data warehouse", "14:00", []],
        ["DWH-040", "Statistics for the ministry", "WAREHOUSE", "Data warehouse", "15:00", ["DWH-010"]],
        ["DWH-050", "Archive closed cases", "WAREHOUSE", "Data warehouse", "17:00", []],
    ].map(([jobId, name, system, team, dueBy, waitsFor]) =>
        ({ jobId, name, system, waitsFor, dueBy, team, contactName: contacts[team][0], contactPhone: contacts[team][1] }));

    // For every job that had trouble: the tries of the night. null stands for a good run.
    const trouble = {
        "2026-09-01": {
            "DWH-020": ["Deadlock on table FACT_PAYMENT, process ended", null],
        },
        "2026-09-02": {
            "REG-020": [
                "File POPREG_20260902.xml not found on transfer server",
                "File POPREG_20260902.xml not found on transfer server",
                "File POPREG_20260902.xml is incomplete: 0 bytes",
            ],
            "REG-040": ["Connection to tax agency closed by remote side", null],
            "PEN-050": [
                "Gave up after 3600 s waiting for lock on table PENSION_AMOUNT",
                "Gave up after 3600 s waiting for lock on table PENSION_AMOUNT",
                "Gave up after 3600 s waiting for lock on table PENSION_AMOUNT",
            ],
            "FAM-040": ["No free database connection", "No free database connection", null],
            "HOU-040": [
                "Tablespace TEMP is full",
                "Tablespace TEMP is full",
                "Tablespace TEMP is full",
                "Case 7731902: rent amount missing, job stopped",
            ],
            "PAY-030": ["Statement 214 out of sequence", null],
            "LET-040": ["Digital mailbox service answered with error 502", null],
        },
    };
    const skipped = { "2026-09-02": { "PEN-060": "Not started: PEN-050 has not finished" } };

    const two = n => (n < 10 ? "0" + n : "" + n);
    const dayAfter = { "2026-09-01": "2026-09-02", "2026-09-02": "2026-09-03" };
    // minutes after 18:00 UTC on the evening of the batch
    const clock = (date, minutes) => {
        const hour = 18 + Math.floor(minutes / 60);
        return (hour < 24 ? date : dayAfter[date]) + "T" + two(hour % 24) + ":" + two(minutes % 60) + ":00Z";
    };

    const night = (date) => {
        const runs = [];
        jobs.forEach((job, i) => {
            const base = { jobId: job.jobId, jobName: job.name };
            const start = 5 + i * 11;
            if (skipped[date] && skipped[date][job.jobId]) {
                runs.push(Object.assign({}, base, {
                    attempt: 0, status: "skipped", scheduledAt: clock(date, start), startedAt: null, endedAt: null, message: skipped[date][job.jobId],
                }));
                return;
            }
            const tries = trouble[date][job.jobId] || [null];
            tries.forEach((problem, n) => {
                const at = start + n * 75;
                const length = problem && problem.indexOf("Gave up") === 0 ? 60 : 3 + (i * 7 + n) % 23;
                runs.push(Object.assign({}, base, {
                    attempt: n + 1,
                    status: problem ? "failed" : "succeeded",
                    scheduledAt: clock(date, at),
                    startedAt: clock(date, at),
                    endedAt: clock(date, at + length),
                    message: problem || "Finished, " + (412 + i * 1387) + " records",
                }));
            });
        });
        runs.sort((a, b) => (a.scheduledAt + a.jobId < b.scheduledAt + b.jobId ? 1 : -1));
        runs.forEach((run, i) => { run.runId = "R" + date.slice(5, 7) + date.slice(8) + "-" + (1000 + runs.length - i); });
        return runs;
    };
    const nights = { "2026-09-01": night("2026-09-01"), "2026-09-02": night("2026-09-02") };

    return {
        listJobRuns({ batchDate, page = 1 }) {
            const runs = nights[batchDate] || [];
            return {
                runs: runs.slice((page - 1) * 20, page * 20),
                nextPage: page * 20 < runs.length ? page + 1 : null,
                total: runs.length,
            };
        },
        getJob({ jobId }) {
            const job = jobs.filter(j => j.jobId === jobId)[0];
            if (!job) throw new Error("Job not found: " + jobId);
            return job;
        },
    };
}
