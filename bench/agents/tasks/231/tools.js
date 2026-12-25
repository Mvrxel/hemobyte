(now) => {
    const departments = [
        { id: "D10", name: "Central Services", shortName: "Z", head: "Margit Aumann" },
        { id: "D20", name: "Water and Soil", shortName: "W", head: "Dr. Henning Kroll" },
        { id: "D30", name: "Nature Conservation", shortName: "N", head: "Silvia Baptista" },
        { id: "D40", name: "Energy and Climate", shortName: "E", head: "Dr. Theo Lambrecht" },
        { id: "D50", name: "Agriculture and Food", shortName: "A", head: "Johanna Riedl" },
        { id: "D60", name: "Digital Affairs", shortName: "D", head: "Murat Aksoy" },
    ];
    const names = {
        D10: ["Office space plan", "Travel booking portal", "Canteen contract", "Staff survey", "Records management", "Meeting room screens", "Job advert templates"],
        D20: ["Groundwater measuring points", "Flood map update", "River restoration guide", "Sewage sludge register", "Drinking water report", "Soil protection act revision"],
        D30: ["Wolf monitoring", "Moorland funding scheme", "Nature park signs", "Species database", "Volunteer ranger programme", "Bird protection areas review"],
        D40: ["Heat pump advice line", "Wind area planning", "Climate report", "Municipal energy check", "Charging point map", "Building renovation fund"],
        D50: ["Organic farming plan", "School fruit scheme", "Animal transport checks", "Farm payment forms", "Food waste campaign", "Fertiliser rules revision"],
        D60: ["Permit applications online", "Network renewal", "Open data portal", "Electronic signature", "Laptop replacement", "Intranet relaunch", "Backup data centre"],
    };
    const monthDays = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    const leapDays = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    const two = (n) => (n < 10 ? "0" + n : "" + n);

    // Day of the year (1 or more; may run into the following years, or be 0 or less for the year before) to "YYYY-MM-DD".
    const dayToDate = (year, day) => {
        let y = year, d = day;
        while (d < 1) { y--; d += y % 4 === 0 ? 366 : 365; }
        while (d > (y % 4 === 0 ? 366 : 365)) { d -= y % 4 === 0 ? 366 : 365; y++; }
        const lengths = y % 4 === 0 ? leapDays : monthDays;
        let m = 0;
        while (d > lengths[m]) { d -= lengths[m]; m++; }
        return y + "-" + two(m + 1) + "-" + two(d);
    };

    // Which department a project belongs to, and how many days after (or before) the plan it ends.
    const order = ["D60", "D10", "D20", "D60", "D40", "D50", "D30", "D10", "D40", "D60", "D20", "D50", "D40"];
    const delays = {
        D10: [0, -6, 12, 0, 0, 25, -14, 0],
        D20: [34, 0, 0, 61, -3, 18, 0],
        D30: [0, 0, 9, -10, 0],
        D40: [0, 45, 28, 0, 73, -5, 0, 0, 16],
        D50: [0, 21, 0, -8, 0, 0, 43],
        D60: [58, 0, 92, 31, 0, 120, 14, -2],
    };
    const count = {};
    const projects = [];
    for (let i = 0; i < 260; i++) {
        const departmentId = order[i % order.length];
        const n = count[departmentId] || 0;
        count[departmentId] = n + 1;
        const plannedDay = 40 + i * 4 + (i * 37) % 60; // counted from 1 January 2024
        const delay = delays[departmentId][n % delays[departmentId].length];
        const end = dayToDate(2024, plannedDay + delay);
        const status = i % 17 === 11 ? "stopped" : end > "2026-01-14" ? "running" : "finished";
        const budget = 20000 + ((i * 7919) % 48) * 7500;
        const list = names[departmentId];
        const round = Math.floor(n / list.length);
        projects.push({
            id: "PR-" + (2400 + i),
            name: list[n % list.length] + (round === 0 ? "" : ", part " + (round + 1)),
            departmentId,
            size: budget < 100000 ? "small" : budget < 250000 ? "medium" : "large",
            status,
            startDate: dayToDate(2024, plannedDay - 150 - (i * 53) % 240),
            plannedEnd: dayToDate(2024, plannedDay),
            finishedOn: status === "finished" ? end : null,
            budget,
        });
    }

    return {
        listDepartments() {
            return { departments };
        },
        listProjects({ departmentId, status, finishedFrom, finishedTo, page = 1 }) {
            if (departmentId && !departments.some(d => d.id === departmentId)) throw new Error("Unknown department: " + departmentId);
            const found = projects.filter(p =>
                (!departmentId || p.departmentId === departmentId) &&
                (!status || p.status === status) &&
                (!finishedFrom || (p.finishedOn !== null && p.finishedOn >= finishedFrom)) &&
                (!finishedTo || (p.finishedOn !== null && p.finishedOn <= finishedTo)));
            return {
                projects: found.slice((page - 1) * 50, page * 50),
                total: found.length,
                nextPage: page * 50 < found.length ? page + 1 : null,
            };
        },
    };
}
