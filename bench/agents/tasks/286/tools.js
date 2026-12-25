(now) => {
    const linux = "Red Hat Enterprise Linux 9";
    const windows = "Windows Server 2022";
    const environments = [
        ["env-01", "TEST-A1", linux, 4, 16, "PostgreSQL", "15.8", "available", null],
        ["env-02", "TEST-A2", linux, 4, 16, "PostgreSQL", "16.4", "available", null],
        ["env-03", "TEST-A3", linux, 4, 16, "Oracle", "19.21", "available", "Small, for quick checks"],
        ["env-04", "TEST-A4", windows, 4, 16, "SQL Server", "2022", "available", null],
        ["env-05", "TEST-B1", linux, 8, 32, "Oracle", "12.2", "available", "Same version as the old mainframe interface"],
        ["env-06", "TEST-B2", linux, 8, 24, "Oracle", "19.21", "available", null],
        ["env-07", "TEST-B3", linux, 8, 32, "Oracle", "19.21", "available", null],
        ["env-08", "TEST-B4", linux, 8, 32, "PostgreSQL", "15.8", "available", null],
        ["env-09", "TEST-C1", linux, 12, 48, "Oracle", "19.19", "available", null],
        ["env-10", "TEST-C2", windows, 12, 48, "SQL Server", "2019", "available", null],
        ["env-11", "TEST-C3", linux, 8, 32, "Oracle", "19.21", "maintenance", "New disks, back on 19 October"],
        ["env-14", "TEST-D1", linux, 32, 128, "Oracle", "19.21", "available", "Load tests"],
        ["env-12", "TEST-D2", linux, 16, 64, "Oracle", "19.21", "available", null],
        ["env-15", "TEST-D3", linux, 16, 64, "Oracle", "21.3", "available", null],
        ["env-16", "TEST-D4", linux, 24, 96, "Oracle", "19.22", "available", "Copy of production, pseudonymised"],
        ["env-13", "TEST-OLD", linux, 8, 32, "Oracle", "19.3", "retired", null],
    ].map(e => ({
        id: e[0],
        name: e[1],
        operatingSystem: e[2],
        cpuCores: e[3],
        memoryGb: e[4],
        database: { product: e[5], version: e[6] },
        status: e[7],
        comment: e[8],
    }));
    const bookings = [
        ["env-01", "2026-10-05", "2026-10-30", "Birgit Hansmann", "Accessibility tests", "confirmed"],
        ["env-03", "2026-10-07", "2026-10-09", "Cem Aydin", "Check of the letter texts", "confirmed"],
        ["env-05", "2026-10-19", "2026-10-23", "Ruth Overbeck", "Mainframe interface", "confirmed"],
        ["env-06", "2026-10-12", "2026-10-13", "Cem Aydin", "Installation test 8.4", "confirmed"],
        ["env-07", "2026-10-08", "2026-10-14", "Ruth Overbeck", "Contribution statements", "confirmed"],
        ["env-08", "2026-10-13", "2026-10-15", "Jan Terhorst", "Migration rehearsal", "confirmed"],
        ["env-09", "2026-10-05", "2026-10-09", "Silke Ahrens", "Survivors' pensions", "confirmed"],
        ["env-09", "2026-10-16", "2026-10-22", "Silke Ahrens", "Survivors' pensions, second round", "confirmed"],
        ["env-10", "2026-10-12", "2026-10-16", "Jan Terhorst", "Reporting", "confirmed"],
        ["env-12", "2026-10-06", "2026-10-13", "Birgit Hansmann", "Regression test 8.4", "confirmed"],
        ["env-12", "2026-10-14", "2026-10-20", "Jan Terhorst", "Migration rehearsal", "cancelled"],
        ["env-12", "2026-10-21", "2026-10-28", "Cem Aydin", "Regression test 8.5", "confirmed"],
        ["env-14", "2026-10-19", "2026-10-30", "Load test team", "Yearly pension adjustment", "confirmed"],
        ["env-15", "2026-10-01", "2026-10-07", "Ruth Overbeck", "Trial of Oracle 21", "confirmed"],
        ["env-16", "2026-10-01", "2026-10-31", "Audit office", "Yearly audit", "confirmed"],
        ["env-02", "2026-10-14", "2026-10-14", "Silke Ahrens", "Demo for the works council", "confirmed"],
    ].map((b, i) => ({
        id: "bk-" + (3301 + i * 4),
        environmentId: b[0],
        firstDay: b[1],
        lastDay: b[2],
        bookedBy: b[3],
        purpose: b[4],
        status: b[5],
    }));
    const touching = (from, to) => bookings.filter(b => b.firstDay <= to && b.lastDay >= from);
    return {
        listEnvironments({ status }) {
            return { environments: environments.filter(e => !status || e.status === status) };
        },
        listBookings({ from, to, environmentId }) {
            return { bookings: touching(from, to).filter(b => !environmentId || b.environmentId === environmentId) };
        },
        createBooking({ environmentId, firstDay, lastDay, purpose }) {
            const environment = environments.find(e => e.id === environmentId);
            if (!environment) throw new Error("Environment not found: " + environmentId);
            if (environment.status !== "available") throw new Error(environment.name + " is not available");
            if (!purpose) throw new Error("A purpose is required");
            if (firstDay > lastDay) throw new Error("firstDay is after lastDay");
            if (touching(firstDay, lastDay).some(b => b.environmentId === environmentId && b.status === "confirmed")) {
                throw new Error(environment.name + " is already booked on these days");
            }
            const booking = {
                id: "bk-" + (3301 + bookings.length * 4),
                environmentId,
                firstDay,
                lastDay,
                bookedBy: "Monika Feddersen",
                purpose,
                status: "confirmed",
            };
            bookings.push(booking);
            return booking;
        },
    };
}
