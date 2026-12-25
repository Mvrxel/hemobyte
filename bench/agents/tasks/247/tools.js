(now) => {
    const employees = [
        { id: "emp_meg", name: "Meg Harrop", phone: "07700 900311", contractHours: 32, active: true },
        { id: "emp_owen", name: "Owen Price", phone: "07700 900318", contractHours: 24, active: true },
        { id: "emp_callum", name: "Callum Reid", phone: "07700 900322", contractHours: 24, active: true },
        { id: "emp_priya", name: "Priya Nair", phone: null, contractHours: 24, active: true },
        { id: "emp_ellie", name: "Ellie Stokes", phone: "07700 900340", contractHours: 16, active: true },
        { id: "emp_dawn", name: "Dawn Fletcher", phone: "07700 900347", contractHours: 32, active: true },
        { id: "emp_josh", name: "Josh Tully", phone: "07700 900352", contractHours: 16, active: false },
    ];
    const shifts = [
        ["2026-03-07", "09:00", "17:30", "emp_ellie", "shop", 45, "published"],
        ["2026-03-07", "09:30", "16:30", "emp_dawn", "cafe", 30, "published"],
        ["2026-03-08", "10:00", "16:00", "emp_callum", "shop", 30, "published"],
        ["2026-03-09", "08:00", "16:30", "emp_meg", "nursery", 45, "published"],
        ["2026-03-09", "09:00", "17:30", "emp_callum", "shop", 45, "published"],
        ["2026-03-09", "09:30", "16:30", "emp_dawn", "cafe", 30, "published"],
        ["2026-03-10", "08:00", "16:30", "emp_meg", "nursery", 45, "published"],
        ["2026-03-10", "09:00", "17:30", "emp_owen", "shop", 45, "published"],
        ["2026-03-10", "09:30", "16:30", "emp_priya", "cafe", 30, "published"],
        ["2026-03-11", "08:00", "16:30", "emp_owen", "nursery", 45, "published"],
        ["2026-03-11", "09:00", "17:30", "emp_callum", "shop", 45, "published"],
        ["2026-03-11", "09:30", "16:30", "emp_priya", "cafe", 30, "published"],
        ["2026-03-12", "08:00", "16:30", "emp_meg", "nursery", 45, "published"],
        ["2026-03-12", "09:00", "13:00", "emp_ellie", "shop", 0, "cancelled"],
        ["2026-03-12", "09:00", "17:30", "emp_priya", "shop", 45, "published"],
        ["2026-03-12", "09:30", "16:30", "emp_dawn", "cafe", 30, "published"],
        ["2026-03-13", "08:00", "16:30", "emp_owen", "nursery", 45, "published"],
        ["2026-03-13", "09:00", "17:30", "emp_callum", "shop", 45, "published"],
        ["2026-03-13", "09:30", "16:30", "emp_dawn", "cafe", 30, "published"],
        ["2026-03-14", "08:00", "16:30", "emp_meg", "nursery", 45, "published"],
        ["2026-03-14", "09:00", "13:00", "emp_priya", "shop", 0, "published"],
        ["2026-03-14", "09:00", "17:30", "emp_ellie", "shop", 45, "published"],
        ["2026-03-14", "09:30", "16:30", "emp_dawn", "cafe", 30, "published"],
        ["2026-03-15", "10:00", "16:00", "emp_callum", "shop", 30, "published"],
        ["2026-03-15", "10:00", "16:00", "emp_owen", "nursery", 30, "published"],
        ["2026-03-15", "10:00", "15:30", "emp_ellie", "cafe", 30, "published"],
    ].map(([date, startsAt, endsAt, employeeId, area, breakMinutes, status], i) => (
        { id: "shift_" + (7700 + i), date, startsAt, endsAt, employeeId, area, breakMinutes, status }
    ));
    const timeOff = [
        { id: "off_201", employeeId: "emp_callum", type: "sick", firstDay: "2026-02-24", lastDay: "2026-02-25", status: "approved" },
        { id: "off_204", employeeId: "emp_owen", type: "other", firstDay: "2026-03-17", lastDay: "2026-03-18", status: "approved" },
        { id: "off_198", employeeId: "emp_meg", type: "holiday", firstDay: "2026-03-23", lastDay: "2026-03-28", status: "approved" },
        { id: "off_207", employeeId: "emp_priya", type: "holiday", firstDay: "2026-03-26", lastDay: "2026-03-28", status: "declined" },
        { id: "off_209", employeeId: "emp_callum", type: "holiday", firstDay: "2026-03-29", lastDay: "2026-03-30", status: "requested" },
        { id: "off_195", employeeId: "emp_dawn", type: "holiday", firstDay: "2026-04-01", lastDay: "2026-04-11", status: "approved" },
        { id: "off_210", employeeId: "emp_ellie", type: "holiday", firstDay: "2026-05-23", lastDay: "2026-05-30", status: "approved" },
    ];
    let nextId = 7800;
    return {
        listEmployees() {
            return employees.map(e => ({ ...e }));
        },
        listShifts({ from, to }) {
            const key = (s) => s.date + s.startsAt + s.id;
            return shifts
                .filter(s => s.date >= from && s.date <= to)
                .sort((a, b) => (key(a) < key(b) ? -1 : 1))
                .map(s => ({ ...s }));
        },
        listTimeOff({ from, to }) {
            return timeOff.filter(t => t.firstDay <= to && t.lastDay >= from).map(t => ({ ...t }));
        },
        createShift({ date, startsAt, endsAt, employeeId, area, breakMinutes, status }) {
            if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error("Date must be YYYY-MM-DD: " + date);
            if (status !== "draft" && status !== "published") throw new Error("Status must be draft or published");
            if (employeeId !== null) {
                const employee = employees.filter(e => e.id === employeeId)[0];
                if (!employee) throw new Error("Employee not found: " + employeeId);
                const clash = shifts.some(s => s.employeeId === employeeId && s.date === date && s.status !== "cancelled" && s.startsAt < endsAt && s.endsAt > startsAt);
                if (clash) throw new Error(employee.name + " already has a shift on " + date + " at that time");
            }
            const shift = { id: "shift_" + nextId, date, startsAt, endsAt, employeeId, area, breakMinutes, status };
            nextId += 1;
            shifts.push(shift);
            return { ...shift };
        },
    };
}
