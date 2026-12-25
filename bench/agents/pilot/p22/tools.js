(now) => {
    // id, name, mailbox, department, job title, start date, weekly hours, [entitled, carried over, taken, booked]
    const staff = [
        ["emp_101", "Stefan Krüger", "stefan.krueger", "Finance", "Head of Finance", "2015-02-01", 40, [28, 0, 6, 14]],
        ["emp_102", "Karl Lindqvist", "karl.lindqvist", "Sales", "Account manager", "2016-09-01", 40, [25, 0, 5, 5]],
        ["emp_103", "Amara Nwosu", "amara.nwosu", "Support", "Team lead", "2017-03-13", 40, [25, 3, 6, 5]],
        ["emp_105", "Oscar Dahl", "oscar.dahl", "Warehouse", "Shift lead", "2017-08-01", 40, [25, 2, 9, 10]],
        ["emp_107", "Ben Carlisle", "ben.carlisle", "Support", "Support agent", "2018-01-15", 40, [25, 0, 14, 8]],
        ["emp_109", "Leila Farouk", "leila.farouk", "Sales", "Account manager", "2018-05-02", 32, [25, 1, 8, 0]],
        ["emp_110", "Chiara Lombardi", "chiara.lombardi", "Support", "Support agent", "2018-10-01", 40, [25, 2, 4, 10]],
        ["emp_112", "Dev Patel", "dev.patel", "Support", "Technical support", "2019-04-01", 40, [25, 0, 10, 10]],
        ["emp_113", "Paula Reyes", "paula.reyes", "Warehouse", "Picker", "2019-06-17", 40, [25, 0, 5, 0]],
        ["emp_115", "Mateo Ruiz", "mateo.ruiz", "Sales", "Sales assistant", "2020-01-07", 40, [25, 0, 20, 0]],
        ["emp_118", "Erik Sandström", "erik.sandstroem", "Support", "Technical support", "2020-11-02", 40, [25, 5, 3, 0]],
        ["emp_120", "Quentin Moreau", "quentin.moreau", "Warehouse", "Driver", "2021-03-01", 40, [25, 0, 11, 5]],
        ["emp_121", "Fiona Gallagher", "fiona.gallagher", "Support", "Support agent", "2021-05-17", 40, [25, 0, 9, 10]],
        ["emp_124", "Tilda Berg", "tilda.berg", "Finance", "Accountant", "2021-10-04", 40, [28, 3, 10, 5]],
        ["emp_126", "Goran Petrović", "goran.petrovic", "Support", "Support agent", "2022-02-14", 40, [25, 0, 17.5, 5]],
        ["emp_128", "Nora Byrne", "nora.byrne", "Sales", "Account manager", "2022-08-01", 40, [25, 0, 3, 12]],
        ["emp_131", "Hye-jin Park", "hyejin.park", "Support", "Support agent", "2023-03-06", 24, [15, 1, 3, 5]],
        ["emp_133", "Rina Sato", "rina.sato", "Warehouse", "Picker", "2023-09-11", 40, [25, 0, 2, 5]],
        ["emp_134", "Isaac Mbeki", "isaac.mbeki", "Support", "Support agent", "2024-04-02", 32, [20, 0, 12, 5]],
        ["emp_139", "Julia Novak", "julia.novak", "Support", "Technical support", "2025-01-13", 40, [25, 4, 2, 15]],
    ];
    const employees = staff.map(([id, name, mailbox, department, jobTitle, startDate, weeklyHours]) => ({
        id, name, email: mailbox + "@tallgrass.example", department, jobTitle, startDate, weeklyHours,
    }));
    const balances = staff.map(row => {
        const [entitled, carriedOver, taken, booked] = row[7];
        return { employeeId: row[0], year: 2026, entitled, carriedOver, taken, booked };
    });
    const requests = [
        [5011, "emp_103", "vacation", "2026-03-23", "2026-03-27", 5, "approved", null, "2026-02-12"],
        [5014, "emp_110", "vacation", "2026-07-06", "2026-07-17", 10, "approved", null, "2026-02-20"],
        [5016, "emp_126", "vacation", "2026-06-08", "2026-06-12", 5, "approved", null, "2026-03-02"],
        [5019, "emp_105", "vacation", "2026-08-03", "2026-08-14", 10, "approved", "Enjoy!", "2026-03-11"],
        [5021, "emp_115", "sick", "2026-04-14", "2026-04-15", 2, "approved", null, "2026-04-14"],
        [5024, "emp_107", "vacation", "2026-06-22", "2026-06-26", 5, "declined", "We move to the new phone system that week", "2026-04-16"],
        [5030, "emp_107", "vacation", "2026-08-10", "2026-08-14", 5, "pending", null, "2026-04-27"],
        [5031, "emp_118", "vacation", "2026-07-20", "2026-08-07", 15, "pending", null, "2026-04-28"],
        [5033, "emp_115", "vacation", "2026-06-15", "2026-06-19", 5, "pending", null, "2026-04-30"],
        [5034, "emp_112", "vacation", "2026-09-07", "2026-09-11", 5, "pending", null, "2026-05-04"],
        [5035, "emp_131", "vacation", "2026-07-13", "2026-07-17", 3, "pending", null, "2026-05-04"],
        [5037, "emp_121", "vacation", "2026-06-05", "2026-06-05", 1, "pending", null, "2026-05-05"],
        [5038, "emp_126", "vacation", "2026-10-05", "2026-10-09", 5, "pending", null, "2026-05-06"],
        [5040, "emp_102", "vacation", "2026-08-17", "2026-08-28", 10, "pending", null, "2026-05-07"],
        [5041, "emp_103", "unpaid", "2026-09-14", "2026-09-18", 5, "pending", null, "2026-05-07"],
        [5042, "emp_110", "sick", "2026-05-14", "2026-05-15", 2, "approved", null, "2026-05-14"],
        [5043, "emp_121", "vacation", "2026-08-24", "2026-08-27", 4, "pending", null, "2026-05-14"],
        [5044, "emp_133", "vacation", "2026-07-01", "2026-07-03", 3, "pending", null, "2026-05-14"],
        [5046, "emp_134", "vacation", "2026-07-27", "2026-08-05", 8, "pending", null, "2026-05-15"],
        [5047, "emp_139", "vacation", "2026-12-21", "2026-12-24", 4, "pending", null, "2026-05-15"],
        [5049, "emp_103", "vacation", "2026-06-29", "2026-07-10", 10, "pending", null, "2026-05-15"],
        [5050, "emp_124", "vacation", "2026-06-11", "2026-06-12", 2, "pending", null, "2026-05-15"],
        [5052, "emp_110", "vacation", "2026-10-19", "2026-10-23", 5, "pending", null, "2026-05-16"],
        [5053, "emp_118", "vacation", "2026-05-22", "2026-05-22", 1, "cancelled", null, "2026-05-16"],
        [5055, "emp_131", "vacation", "2026-10-12", "2026-10-14", 2, "pending", null, "2026-05-17"],
    ].map(([number, employeeId, type, from, to, workingDays, status, decisionNote, createdOn]) => ({
        id: "lr_" + number, employeeId, type, from, to, workingDays, status, decisionNote, createdOn,
    })).reverse();

    const pending = requestId => {
        const request = requests.find(r => r.id === requestId);
        if (!request) throw new Error("Leave request not found: " + requestId);
        if (request.status !== "pending") throw new Error("Leave request " + requestId + " is already " + request.status);
        return request;
    };
    return {
        listEmployees({ department }) {
            return { employees: employees.filter(e => !department || e.department === department) };
        },
        listLeaveRequests({ status, employeeId, page = 1 }) {
            const found = requests.filter(r => (!status || r.status === status) && (!employeeId || r.employeeId === employeeId));
            return {
                requests: found.slice((page - 1) * 10, page * 10).map(r => Object.assign({}, r)),
                nextPage: page * 10 < found.length ? page + 1 : null,
            };
        },
        getLeaveBalance({ employeeId }) {
            const balance = balances.find(b => b.employeeId === employeeId);
            if (!balance) throw new Error("Employee not found: " + employeeId);
            return Object.assign({}, balance);
        },
        approveLeaveRequest({ requestId, note = null }) {
            const request = pending(requestId);
            request.status = "approved";
            request.decisionNote = note;
            if (request.type === "vacation") {
                balances.find(b => b.employeeId === request.employeeId).booked += request.workingDays;
            }
            return Object.assign({}, request);
        },
        declineLeaveRequest({ requestId, note }) {
            const request = pending(requestId);
            if (!note) throw new Error("A note is needed to decline a request");
            request.status = "declined";
            request.decisionNote = note;
            return Object.assign({}, request);
        },
    };
}
