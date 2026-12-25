(now) => {
    // Shifts as [day in June, start, end]; "x" marks a cancelled one
    const rota = [
        ["emp_11", "Aoife Brennan", "bar", [[1, "16:00", "23:30"], [2, "16:00", "23:30"], [5, "17:00", "00:30"], [6, "10:00", "16:00"], [7, "12:00", "18:00"], [9, "17:00", "23:30"], [10, "17:00", "23:30"], [12, "17:00", "00:30"], [13, "17:00", "01:00"]]],
        ["emp_12", "Cian Walsh", "kitchen", [[1, "07:00", "15:00"], [2, "07:00", "15:00"], [3, "07:00", "15:00"], [4, "07:00", "15:00"], [5, "07:00", "15:30"], [8, "07:00", "15:00"], [9, "07:00", "15:00"], [10, "07:00", "15:00"], [11, "07:00", "15:00"], [12, "07:00", "15:30"]]],
        ["emp_14", "Marta Nowak", "floor", [[2, "09:00", "17:00"], [3, "15:00", "23:00"], [4, "10:00", "18:00"], [6, "11:00", "19:00"], [7, "11:00", "19:00"], [9, "09:00", "17:00"], [10, "09:00", "17:00"], [13, "11:00", "20:00"], [14, "11:00", "19:00"]]],
        ["emp_15", "Tomás Keane", "bar", [[3, "16:00", "23:30"], [4, "16:00", "23:30"], [6, "17:00", "01:00"], [7, "16:00", "22:30"], [11, "16:00", "23:30"], [12, "15:00", "23:45"], [13, "09:00", "16:00"], [14, "12:00", "18:00"]]],
        ["emp_17", "Niamh Duffy", "floor", [[1, "09:00", "17:00"], [5, "12:00", "20:00"], [6, "12:00", "20:00"], [7, "14:00", "22:00"], [8, "07:00", "14:30"], [11, "09:00", "17:00"], [12, "12:00", "20:00"], [14, "10:00", "18:00"]]],
        ["emp_18", "Viktor Sandu", "kitchen", [[3, "14:00", "22:00"], [4, "14:00", "22:00"], [6, "14:00", "22:30"], [7, "14:00", "22:00"], [10, "15:00", "23:30"], [11, "08:00", "15:00", "x"], [12, "14:00", "22:30"], [13, "14:00", "22:30"]]],
        ["emp_20", "Oisín Farrell", "kitchen", [[2, "12:00", "20:00"], [4, "12:00", "20:30"], [5, "07:00", "13:00"], [6, "07:00", "15:00"], [7, "07:00", "15:00"], [11, "08:00", "15:00"], [13, "07:00", "15:00"], [14, "07:00", "15:00"]]],
    ];
    const at = (day, time) => "2026-06-" + (day < 10 ? "0" + day : day) + "T" + time + ":00+01:00";
    const shifts = [];
    rota.forEach(([employeeId, employeeName, area, list]) => {
        list.forEach(([day, start, end, mark]) => {
            shifts.push({
                employeeId,
                employeeName,
                area,
                startsAt: at(day, start),
                endsAt: at(end < start ? day + 1 : day, end),
                breakMinutes: end < start || area === "kitchen" ? 45 : 30,
                status: mark === "x" ? "cancelled" : "worked",
            });
        });
    });
    shifts.sort((a, b) => (a.startsAt < b.startsAt ? -1 : a.startsAt > b.startsAt ? 1 : a.employeeId < b.employeeId ? -1 : 1));
    const all = shifts.map((s, i) => ({ id: "shift_" + (2650 + i), ...s }));
    return {
        listShifts({ from, to, employeeId }) {
            if (!from || !to || from > to) throw new Error("Give a period with from and to");
            return {
                shifts: all.filter(s => s.startsAt.slice(0, 10) >= from && s.startsAt.slice(0, 10) <= to && (!employeeId || s.employeeId === employeeId)),
            };
        },
    };
}
