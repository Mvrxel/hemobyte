(now) => {
    const reports = [
        { date: "2026-08-13", foodSales: 1184.5, drinkSales: 962.2, refunds: 0, tipsCash: 61.3, tipsCard: 88.75, closedBy: "Hannah Doyle" },
        { date: "2026-08-14", foodSales: 1876.0, drinkSales: 2210.4, refunds: 14.5, tipsCash: 132.1, tipsCard: 174.2, closedBy: "Rob Whitfield" },
        { date: "2026-08-15", foodSales: 2433.75, drinkSales: 2891.6, refunds: 22, tipsCash: 186.4, tipsCard: 241.35, closedBy: "Rob Whitfield" },
    ];
    const shifts = [
        ["2026-08-14", "Rob Whitfield", "owner", "15:00", "00:00", "worked", 8.5],
        ["2026-08-14", "Hannah Doyle", "bar", "17:00", "00:00", "worked", 6.5],
        ["2026-08-14", "Kwame Asante", "kitchen", "14:00", "22:30", "worked", 8],
        ["2026-08-14", "Aisha Rahman", "floor", "17:30", "23:00", "worked", 5.5],
        ["2026-08-14", "Milo Hart", "bar", "18:00", "23:00", "worked", 4.75],
        ["2026-08-15", "Rob Whitfield", "owner", "11:00", "00:30", "worked", 11],
        ["2026-08-15", "Hannah Doyle", "bar", "11:30", "15:30", "worked", 4],
        ["2026-08-15", "Kwame Asante", "kitchen", "13:00", "22:30", "worked", 8.5],
        ["2026-08-15", "Lucy Marsh", "floor", "11:30", "17:30", "worked", 6],
        ["2026-08-15", "Ben Ollerton", "kitchen", "10:30", "18:00", "worked", 7],
        ["2026-08-15", "Sophie Lane", "floor", "17:00", "23:00", "no_show", null],
        ["2026-08-15", "Aisha Rahman", "floor", "17:30", "23:00", "worked", 5.5],
        ["2026-08-15", "Hannah Doyle", "bar", "18:30", "00:15", "worked", 5.5],
        ["2026-08-15", "Jack Tierney", "floor", "18:00", "22:30", "worked", 4.5],
        ["2026-08-15", "Milo Hart", "bar", "20:00", "23:30", "worked", 3.5],
        ["2026-08-16", "Rob Whitfield", "owner", "11:00", "19:00", "planned", null],
        ["2026-08-16", "Ben Ollerton", "kitchen", "10:00", "17:00", "planned", null],
        ["2026-08-16", "Lucy Marsh", "floor", "11:30", "17:30", "planned", null],
        ["2026-08-16", "Jack Tierney", "floor", "12:00", "18:00", "planned", null],
    ].map(([date, staffName, position, plannedStart, plannedEnd, status, hoursWorked], i) => (
        { id: "sh_" + (5520 + i), date, staffName, position, plannedStart, plannedEnd, status, hoursWorked }
    ));
    return {
        getDayReport({ date }) {
            const report = reports.filter(r => r.date === date)[0];
            if (!report) throw new Error("No closing report for " + date);
            return { ...report };
        },
        listShifts({ date }) {
            return shifts.filter(s => s.date === date).map(s => ({ ...s }));
        },
    };
}
