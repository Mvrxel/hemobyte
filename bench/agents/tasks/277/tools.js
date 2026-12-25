(now) => {
    const employees = [
        { id: "e-01", name: "Hazel Mortimer", jobTitle: "Shop manager", startedOn: "2017-03-06", leftOn: null, workingDays: ["tue", "wed", "thu", "fri", "sat"], allowanceDays: 25, carriedOverDays: 3 },
        { id: "e-02", name: "Dean Oakes", jobTitle: "Head mechanic", startedOn: "2018-09-17", leftOn: null, workingDays: ["mon", "tue", "wed", "thu", "fri"], allowanceDays: 25, carriedOverDays: 0 },
        { id: "e-04", name: "Rukhsana Mir", jobTitle: "Mechanic", startedOn: "2021-05-04", leftOn: null, workingDays: ["mon", "tue", "thu", "fri", "sat"], allowanceDays: 23, carriedOverDays: 1.5 },
        { id: "e-06", name: "Lewis Tranter", jobTitle: "Sales", startedOn: "2022-02-14", leftOn: "2026-06-30", workingDays: ["wed", "thu", "fri", "sat"], allowanceDays: 9, carriedOverDays: 0 },
        { id: "e-07", name: "Amy Colclough", jobTitle: "Sales", startedOn: "2023-04-11", leftOn: null, workingDays: ["thu", "fri", "sat"], allowanceDays: 14, carriedOverDays: 2 },
        { id: "e-09", name: "Piotr Wrona", jobTitle: "Mechanic", startedOn: "2024-08-05", leftOn: null, workingDays: ["mon", "tue", "wed", "thu", "fri"], allowanceDays: 23, carriedOverDays: 0 },
        { id: "e-10", name: "Bella Stead", jobTitle: "Accounts", startedOn: "2026-05-05", leftOn: null, workingDays: ["mon", "wed"], allowanceDays: 6.5, carriedOverDays: 0 },
    ];
    const requests = [
        ["e-02", "holiday", "2025-12-29", "2026-01-02", false, "approved", "2025-10-20"],
        ["e-09", "sick", "2026-01-19", "2026-01-21", false, "approved", "2026-01-19"],
        ["e-01", "holiday", "2026-02-17", "2026-02-21", false, "approved", "2026-01-08"],
        ["e-06", "holiday", "2026-02-25", "2026-02-28", false, "approved", "2026-01-30"],
        ["e-04", "holiday", "2026-03-20", "2026-03-20", true, "approved", "2026-03-11"],
        ["e-02", "holiday", "2026-04-02", "2026-04-10", false, "approved", "2026-01-12"],
        ["e-07", "holiday", "2026-04-09", "2026-04-11", false, "declined", "2026-02-20"],
        ["e-07", "holiday", "2026-04-16", "2026-04-18", false, "approved", "2026-02-24"],
        ["e-09", "holiday", "2026-05-05", "2026-05-08", false, "approved", "2026-03-02"],
        ["e-06", "holiday", "2026-05-20", "2026-05-23", false, "approved", "2026-04-07"],
        ["e-04", "holiday", "2026-05-26", "2026-06-06", false, "approved", "2026-02-09"],
        ["e-01", "sick", "2026-06-09", "2026-06-10", false, "approved", "2026-06-09"],
        ["e-02", "holiday", "2026-06-19", "2026-06-19", true, "approved", "2026-06-02"],
        ["e-01", "holiday", "2026-07-07", "2026-07-11", false, "approved", "2026-01-08"],
        ["e-09", "holiday", "2026-07-20", "2026-07-24", false, "cancelled", "2026-05-11"],
        ["e-10", "holiday", "2026-07-27", "2026-07-29", false, "approved", "2026-06-15"],
        ["e-02", "holiday", "2026-08-03", "2026-08-14", false, "approved", "2026-02-16"],
        ["e-07", "holiday", "2026-08-20", "2026-09-05", false, "approved", "2026-03-19"],
        ["e-09", "holiday", "2026-08-24", "2026-09-04", false, "approved", "2026-05-11"],
        ["e-04", "unpaid", "2026-09-10", "2026-09-11", false, "approved", "2026-08-25"],
        ["e-01", "holiday", "2026-09-25", "2026-09-26", false, "approved", "2026-08-13"],
        ["e-04", "holiday", "2026-10-22", "2026-10-24", false, "approved", "2026-07-28"],
        ["e-10", "holiday", "2026-10-26", "2026-10-28", false, "pending", "2026-10-02"],
        ["e-02", "holiday", "2026-11-06", "2026-11-06", false, "approved", "2026-09-21"],
        ["e-07", "holiday", "2026-11-19", "2026-11-19", false, "pending", "2026-10-05"],
        ["e-09", "holiday", "2026-12-21", "2027-01-08", false, "approved", "2026-08-31"],
        ["e-01", "holiday", "2026-12-29", "2027-01-02", false, "approved", "2026-09-15"],
    ].map(([employeeId, type, firstDay, lastDay, halfDay, status, requestedOn], i) => (
        { id: "LR-" + (614 + i), employeeId, type, firstDay, lastDay, halfDay, status, requestedOn }
    ));
    const bankHolidays = [
        ["2025-12-25", "Christmas Day"],
        ["2025-12-26", "Boxing Day"],
        ["2026-01-01", "New Year's Day"],
        ["2026-04-03", "Good Friday"],
        ["2026-04-06", "Easter Monday"],
        ["2026-05-04", "Early May bank holiday"],
        ["2026-05-25", "Spring bank holiday"],
        ["2026-08-31", "Summer bank holiday"],
        ["2026-12-25", "Christmas Day"],
        ["2026-12-28", "Boxing Day (substitute day)"],
        ["2027-01-01", "New Year's Day"],
        ["2027-03-26", "Good Friday"],
        ["2027-03-29", "Easter Monday"],
    ].map(([date, name]) => ({ date, name }));
    return {
        listEmployees() {
            return employees.map(e => ({ ...e, workingDays: e.workingDays.slice() }));
        },
        listLeaveRequests({ year, page = 1 }) {
            const found = requests.filter(r => r.firstDay <= year + "-12-31" && r.lastDay >= year + "-01-01");
            return {
                requests: found.slice((page - 1) * 15, page * 15).map(r => ({ ...r })),
                nextPage: page * 15 < found.length ? page + 1 : null,
            };
        },
        listBankHolidays({ year }) {
            return bankHolidays.filter(h => h.date.slice(0, 4) === String(year)).map(h => ({ ...h }));
        },
    };
}
