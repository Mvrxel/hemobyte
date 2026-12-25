(now) => {
    const caregivers = [
        { id: "cg_marisol", name: "Marisol Vega", role: "nanny", hourlyRate: 24, phone: "+1 312 555 0148", startedOn: "2024-08-19", active: true },
        { id: "cg_jenna", name: "Jenna Pruitt", role: "babysitter", hourlyRate: 18, phone: "+1 312 555 0171", startedOn: "2025-05-03", active: true },
        { id: "cg_theo", name: "Theo Lindgren", role: "tutor", hourlyRate: 35, phone: null, startedOn: "2025-01-13", active: false },
    ];
    const entries = [
        ["cg_marisol", "2026-02-16", "07:30", "17:00", 30, null],
        ["cg_marisol", "2026-02-17", "07:30", "17:00", 30, null],
        ["cg_marisol", "2026-02-18", "07:30", "17:15", 30, null],
        ["cg_marisol", "2026-02-19", "07:30", "17:00", 30, null],
        ["cg_marisol", "2026-02-20", "07:30", "13:00", 0, "Early Friday"],
        ["cg_jenna", "2026-02-21", "18:00", "22:30", 0, null],
        ["cg_marisol", "2026-02-23", "07:30", "17:00", 30, null],
        ["cg_marisol", "2026-02-24", "07:30", "17:00", 30, null],
        ["cg_marisol", "2026-02-25", "07:45", "17:00", 30, null],
        ["cg_marisol", "2026-02-26", "07:30", "17:00", 30, null],
        ["cg_marisol", "2026-02-27", "07:30", "16:00", 30, null],
        ["cg_marisol", "2026-03-02", "07:30", "17:00", 30, null],
        ["cg_marisol", "2026-03-03", "07:30", "17:30", 30, null],
        ["cg_marisol", "2026-03-04", "07:30", "17:00", 30, null],
        ["cg_marisol", "2026-03-05", "07:30", "18:15", 30, "Dan's train was late"],
        ["cg_marisol", "2026-03-06", "07:30", "16:00", 30, null],
        ["cg_jenna", "2026-03-07", "17:30", "23:00", 0, "Date night"],
        ["cg_marisol", "2026-03-09", "07:30", "17:00", 30, null],
        ["cg_marisol", "2026-03-10", "07:30", "12:00", 0, null],
        ["cg_marisol", "2026-03-10", "15:00", "18:00", 0, "Back after her appointment"],
        ["cg_marisol", "2026-03-11", "07:30", "17:00", 30, null],
        ["cg_marisol", "2026-03-13", "07:30", "17:45", 30, null],
        ["cg_jenna", "2026-03-14", "18:00", "22:00", 0, null],
    ].map(([caregiverId, date, clockIn, clockOut, unpaidBreakMinutes, note], i) => (
        { id: "te_" + (4101 + i), caregiverId, date, clockIn, clockOut, unpaidBreakMinutes, note }
    ));
    const trips = [
        ["cg_marisol", "2026-02-17", "Soccer practice", 11.4, "own"],
        ["cg_marisol", "2026-02-19", "Swim lesson", 9.2, "family"],
        ["cg_marisol", "2026-02-24", "Soccer practice", 11.4, "own"],
        ["cg_marisol", "2026-02-26", "Swim lesson", 9.2, "own"],
        ["cg_marisol", "2026-03-02", "School pickup", 5.8, "own"],
        ["cg_marisol", "2026-03-03", "Soccer practice", 11.4, "own"],
        ["cg_marisol", "2026-03-04", "School pickup", 5.8, "own"],
        ["cg_marisol", "2026-03-05", "Swim lesson", 9.2, "family"],
        ["cg_marisol", "2026-03-06", "Library", 4.6, "own"],
        ["cg_jenna", "2026-03-07", "Pizza with the kids", 3.2, "own"],
        ["cg_marisol", "2026-03-09", "School pickup", 5.8, "own"],
        ["cg_marisol", "2026-03-10", "Soccer practice", 11.4, "own"],
        ["cg_marisol", "2026-03-11", "Dentist, Leo", 14, "own"],
        ["cg_marisol", "2026-03-13", "School pickup", 5.8, "own"],
        ["cg_marisol", "2026-03-13", "Swim lesson", 9.2, "family"],
    ].map(([caregiverId, date, purpose, miles, car], i) => (
        { id: "tr_" + (880 + i), caregiverId, date, purpose, miles, car }
    ));
    const payments = [
        { id: "pay_319", caregiverId: "cg_jenna", date: "2026-03-07", type: "wages", amount: 99, settled: null, memo: null },
        { id: "pay_318", caregiverId: "cg_marisol", date: "2026-03-06", type: "advance", amount: 150, settled: false, memo: "Car repair" },
        { id: "pay_316", caregiverId: "cg_marisol", date: "2026-03-01", type: "wages", amount: 2140.4, settled: null, memo: "Feb 16 - Mar 1" },
        { id: "pay_311", caregiverId: "cg_marisol", date: "2026-02-15", type: "wages", amount: 1874.6, settled: null, memo: "Feb 2 - Feb 15, less January advance" },
        { id: "pay_304", caregiverId: "cg_marisol", date: "2026-02-01", type: "wages", amount: 1988.35, settled: null, memo: "Jan 19 - Feb 1" },
        { id: "pay_301", caregiverId: "cg_marisol", date: "2026-01-29", type: "advance", amount: 100, settled: true, memo: null },
        { id: "pay_287", caregiverId: "cg_marisol", date: "2025-12-19", type: "gift", amount: 400, settled: null, memo: "Christmas" },
    ];
    const check = (id) => {
        if (!caregivers.some(c => c.id === id)) throw new Error("No caregiver with id " + id);
    };
    const pick = (list, { caregiverId, from, to }) => {
        check(caregiverId);
        return list.filter(x => x.caregiverId === caregiverId && x.date >= from && x.date <= to).map(x => ({ ...x }));
    };
    return {
        listCaregivers() {
            return caregivers.map(c => ({ ...c }));
        },
        listTimeEntries(input) {
            return pick(entries, input);
        },
        listTrips(input) {
            return pick(trips, input);
        },
        listPayments({ caregiverId }) {
            check(caregiverId);
            return payments.filter(p => p.caregiverId === caregiverId).map(p => ({ ...p }));
        },
    };
}
