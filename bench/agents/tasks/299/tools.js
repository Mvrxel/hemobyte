(now) => {
    const departments = [
        { name: "Procurement", titles: ["Orders approved after the invoice had arrived", "Contracts above the limit without three quotes", "Supplier bank details changed without a second check", "Expired contracts still in use"] },
        { name: "Finance", titles: ["Bank reconciliation not signed", "Manual bookings without supporting documents", "Late month-end closing", "Shared login for the payment system"] },
        { name: "IT Services", titles: ["Accounts of former employees still active", "Backup restore not tested", "Missing security updates on servers", "No list of administrator accounts"] },
        { name: "Human Resources", titles: ["Work permits not on file", "Overtime paid without approval", "Reference checks missing"] },
        { name: "Estates and Facilities", titles: ["Fire drill records incomplete", "Lift inspection overdue", "Contractors on site without induction"] },
        { name: "Pharmacy", titles: ["Differences in the stock of controlled drugs", "Fridge temperatures not recorded at weekends", "Expired medicines on the shelf"] },
        { name: "Patient Records", titles: ["Access to records not reviewed", "Paper files kept longer than allowed", "Records sent to the wrong address"] },
        { name: "Research Office", titles: ["Consent forms missing", "Grant spending without a budget check"] },
    ];
    const order = [0, 2, 1, 4, 6, 2, 0, 3, 5, 2, 4, 6, 0, 1, 7, 2, 4, 5, 6];
    const severities = ["medium", "low", "high", "medium", "low", "medium", "high", "low", "medium", "low", "medium"];
    const monthsToSolve = { high: 3, medium: 6, low: 10 };
    const owners = ["Claire Donovan", "Samir Haddad", "Ruth Ellison", "Peter Nowak", "Joy Mensah", "Graham Tully", "Ines Carvalho"];
    const two = n => (n < 10 ? "0" : "") + n;
    // month 0 is January 2024
    const date = (month, day) => (2024 + Math.floor(month / 12)) + "-" + two(month % 12 + 1) + "-" + two(day);
    const findings = [];
    for (let i = 0; i < 174; i++) {
        const month = 4 + Math.floor(i / 6);
        const age = 32 - month;
        const department = departments[order[i % 19]];
        const severity = severities[(i * 3) % 11];
        const accepted = i % 29 === 12;
        const closed = !accepted && age >= 2 && (i * 7) % 31 < 8 + age;
        const day = 2 + (i % 6) * 4;
        findings.push({
            id: "IA-" + (i < 9 ? "000" : i < 99 ? "00" : "0") + (i + 1),
            title: department.titles[i % department.titles.length],
            audit: department.name + " audit " + (2024 + Math.floor(month / 12)),
            department: department.name, severity,
            status: accepted ? "risk_accepted" : closed ? "closed" : "open",
            raisedOn: date(month, day),
            dueDate: age <= 1 && i % 3 === 0 ? null : date(month + monthsToSolve[severity], 28),
            closedOn: closed ? date(Math.min(month + 1 + i % 5, 32), 1) : null,
            actionOwner: i % 17 === 5 ? null : owners[i % 7],
        });
    }
    findings.reverse();
    return {
        listFindings({ page = 1 } = {}) {
            return { findings: findings.slice((page - 1) * 50, page * 50), total: findings.length, nextPage: page * 50 < findings.length ? page + 1 : null };
        },
    };
}
