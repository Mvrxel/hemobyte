(now) => {
    const employees = [
        ["E-1001", "Margaret", "Doyle", "General manager", "Office", null, "active", "2011-04-04", null],
        ["E-1004", "Colin", "Bassett", "Plant area supervisor", "Plants", "E-1001", "active", "2014-03-10", null],
        ["E-1007", "Aisha", "Rahman", "Café supervisor", "Café", "E-1001", "active", "2017-06-19", null],
        ["E-1009", "Dean", "Harris", "Plant assistant", "Plants", "E-1004", "left", "2019-05-13", "2026-02-20"],
        ["E-1012", "Tom", "Whitlock", "Plant assistant", "Plants", "E-1004", "active", "2020-02-24", null],
        ["E-1015", "Jenny", "Marsh", "Till assistant", "Shop", "E-1001", "active", "2021-09-06", null],
        ["E-1019", "Piotr", "Zielinski", "Yard and deliveries", "Yard", "E-1001", "active", "2022-03-28", null],
        ["E-1021", "Grace", "Okafor", "Café assistant", "Café", "E-1007", "active", "2023-04-17", null],
        ["E-1023", "Luke", "Fenner", "Weekend assistant", "Plants", "E-1004", "active", "2024-07-06", null],
        ["E-1026", "Sandra", "Pike", "Bookkeeper", "Office", "E-1001", "active", "2024-10-01", null],
        ["E-1028", "Hannah", "Cole", "Weekend café assistant", "Café", "E-1007", "active", "2025-05-31", null],
        ["E-1030", "Ravi", "Nair", "Plant assistant", "Plants", "E-1004", "active", "2026-03-04", null],
    ].map(e => ({
        id: e[0],
        firstName: e[1],
        lastName: e[2],
        email: e[1].toLowerCase() + "." + e[2].toLowerCase() + "@fernhillgardens.example",
        jobTitle: e[3],
        department: e[4],
        managerId: e[5],
        status: e[6],
        startDate: e[7],
        endDate: e[8],
    }));

    const pay = [
        ["E-1001", "salary", 46500, "2025-04-01"],
        ["E-1004", "hourly", 16.5, "2025-04-01"],
        ["E-1007", "hourly", 15.2, "2025-04-01"],
        ["E-1009", "hourly", 13.2, "2025-04-01"],
        ["E-1012", "hourly", 13.2, "2025-04-01"],
        ["E-1015", "hourly", 12.8, "2025-04-01"],
        ["E-1019", "hourly", 14.6, "2025-10-01"],
        ["E-1021", "hourly", 12.8, "2025-04-01"],
        ["E-1023", "hourly", 12.4, "2025-04-01"],
        ["E-1026", "salary", 31200, "2025-04-01"],
        ["E-1028", "hourly", 12.4, "2025-05-31"],
        ["E-1030", "hourly", 13.2, "2026-03-04"],
    ].map(p => ({ employeeId: p[0], type: p[1], amount: p[2], currency: "GBP", effectiveFrom: p[3] }));

    // employee, date, in, out, break in minutes, paid hours, status
    const shifts = [
        ["E-1004", "2026-02-27", "07:30", "16:30", 30, 8.5, "approved"],
        ["E-1019", "2026-02-27", "07:00", "14:30", 30, 7, "approved"],
        ["E-1012", "2026-02-28", "08:00", "16:30", 30, 8, "approved"],
        ["E-1023", "2026-02-28", "09:00", "17:30", 30, 8, "approved"],
        ["E-1028", "2026-02-28", "09:00", "15:00", 30, 5.5, "approved"],
        ["E-1023", "2026-03-01", "10:00", "16:30", 30, 6, "approved"],
        ["E-1021", "2026-03-01", "10:00", "16:30", 30, 6, "approved"],

        ["E-1004", "2026-03-02", "07:30", "16:30", 30, 8.5, "approved"],
        ["E-1007", "2026-03-02", "08:00", "16:30", 30, 8, "approved"],
        ["E-1012", "2026-03-02", "08:00", "16:30", 30, 8, "approved"],
        ["E-1015", "2026-03-02", "09:00", "17:30", 60, 7.5, "approved"],
        ["E-1019", "2026-03-02", "07:00", "17:00", 45, 9.25, "approved"],

        ["E-1004", "2026-03-03", "07:30", "16:30", 30, 8.5, "approved"],
        ["E-1012", "2026-03-03", "08:00", "16:30", 30, 8, "approved"],
        ["E-1015", "2026-03-03", "09:00", "17:30", 60, 7.5, "approved"],
        ["E-1019", "2026-03-03", "07:00", "17:00", 45, 9.25, "approved"],
        ["E-1021", "2026-03-03", "10:00", "16:00", 30, 5.5, "approved"],

        ["E-1004", "2026-03-04", "07:30", "16:30", 30, 8.5, "approved"],
        ["E-1007", "2026-03-04", "08:00", "16:30", 30, 8, "approved"],
        ["E-1012", "2026-03-04", "08:00", "16:30", 30, 8, "approved"],
        ["E-1015", "2026-03-04", "09:00", "17:30", 60, 7.5, "approved"],
        ["E-1019", "2026-03-04", "07:00", "17:00", 45, 9.25, "approved"],
        ["E-1030", "2026-03-04", "08:00", "16:30", 30, 8, "approved"],

        ["E-1004", "2026-03-05", "07:30", "16:30", 30, 8.5, "approved"],
        ["E-1007", "2026-03-05", "08:00", "16:30", 30, 8, "approved"],
        ["E-1012", "2026-03-05", "08:00", "16:30", 30, 8, "approved"],
        ["E-1019", "2026-03-05", "07:00", "17:00", 45, 9.25, "approved"],
        ["E-1021", "2026-03-05", "10:00", "16:00", 30, 5.5, "approved"],
        ["E-1030", "2026-03-05", "08:00", "16:30", 30, 8, "approved"],

        ["E-1007", "2026-03-06", "08:00", "16:30", 30, 8, "approved"],
        ["E-1015", "2026-03-06", "09:00", "17:30", 60, 7.5, "pending"],
        ["E-1019", "2026-03-06", "07:00", "14:30", 30, 7, "approved"],
        ["E-1021", "2026-03-06", "10:00", "16:00", 30, 5.5, "approved"],
        ["E-1030", "2026-03-06", "08:00", "16:30", 30, 8, "approved"],

        ["E-1004", "2026-03-07", "07:30", "17:00", 30, 9, "approved"],
        ["E-1007", "2026-03-07", "08:00", "16:30", 30, 8, "approved"],
        ["E-1012", "2026-03-07", "08:00", "16:30", 30, 8, "approved"],
        ["E-1023", "2026-03-07", "09:00", "17:30", 30, 8, "approved"],
        ["E-1028", "2026-03-07", "09:00", "15:00", 30, 5.5, "approved"],

        ["E-1012", "2026-03-08", "10:00", "16:30", 30, 6, "approved"],
        ["E-1021", "2026-03-08", "10:00", "16:30", 30, 6, "pending"],
        ["E-1023", "2026-03-08", "10:00", "16:30", 30, 6, "approved"],
        ["E-1028", "2026-03-08", "10:00", "16:30", 30, 6, "pending"],
        ["E-1030", "2026-03-08", "10:00", "16:30", 30, 6, "approved"],

        ["E-1004", "2026-03-09", "07:30", null, 0, null, "pending"],
        ["E-1012", "2026-03-09", "08:00", null, 0, null, "pending"],
        ["E-1019", "2026-03-09", "07:00", null, 0, null, "pending"],
    ].map((s, i) => ({
        id: "SH-" + (48210 + i),
        employeeId: s[0],
        date: s[1],
        clockIn: s[2],
        clockOut: s[3],
        breakMinutes: s[4],
        hours: s[5],
        status: s[6],
    }));

    return {
        listEmployees({ status }) {
            return employees.filter(e => !status || e.status === status);
        },
        getPay({ employeeId }) {
            const found = pay.filter(p => p.employeeId === employeeId);
            if (found.length === 0) throw new Error("No employee with id " + employeeId);
            return found[0];
        },
        listShifts({ from, to, employeeId }) {
            return shifts.filter(s => s.date >= from && s.date <= to && (!employeeId || s.employeeId === employeeId));
        },
    };
}
