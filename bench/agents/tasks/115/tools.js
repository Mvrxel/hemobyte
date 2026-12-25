(now) => {
    const employees = [
        ["IN-20431", "Devika Raman", "Senior Commissioning Engineer", "Process Automation", "Pune", "devika.raman"],
        ["IN-20877", "Deepak Raman", "Tax Analyst", "Shared Services", "Bengaluru", "deepak.raman"],
        ["IN-19650", "Arvind Kulkarni", "Commissioning Lead", "Process Automation", "Pune", "arvind.kulkarni"],
        ["IN-21202", "Sneha Patwardhan", "Controls Engineer", "Process Automation", "Pune", "sneha.patwardhan"],
        ["IN-18344", "Ramanathan Iyer", "Project Director", "Energy", "Chennai", "ramanathan.iyer"],
        ["IN-22015", "Farhan Qureshi", "Field Service Engineer", "Energy", "Vadodara", "farhan.qureshi"],
        ["IN-20119", "Meera Joshi", "Quality Manager", "Process Automation", "Pune", "meera.joshi"],
        ["IN-21748", "Karthik Subramanian", "Safety Engineer", "Energy", "Chennai", "karthik.subramanian"],
    ].map(([id, name, jobTitle, businessUnit, homeOffice, mail]) =>
        ({ id, name, jobTitle, businessUnit, nationality: "IN", homeOffice, email: mail + "@sahyadri-automation.example" }));

    const stay = (id, countryCode, country, schengen, entryDate, exitDate, source = "passport_stamp", reason = "business") =>
        ({ id, countryCode, country, schengen, entryDate, exitDate, reason, source });
    const history = {
        "IN-20431": [
            stay("ST-9120", "PL", "Poland", true, "2026-03-09", "2026-03-13"),
            stay("ST-9077", "AE", "United Arab Emirates", false, "2026-03-02", "2026-03-05"),
            stay("ST-8892", "NL", "Netherlands", true, "2026-01-12", "2026-02-20"),
            stay("ST-8710", "GB", "United Kingdom", false, "2025-12-05", "2025-12-12"),
            stay("ST-8709", "BE", "Belgium", true, "2025-11-28", "2025-12-05", "booking"),
            stay("ST-8683", "FR", "France", true, "2025-11-17", "2025-11-28"),
            stay("ST-8415", "NL", "Netherlands", true, "2025-09-08", "2025-10-24"),
            stay("ST-8166", "LK", "Sri Lanka", false, "2025-07-19", "2025-07-27", "self_reported", "private"),
            stay("ST-7988", "DE", "Germany", true, "2025-06-02", "2025-06-20"),
            stay("ST-7604", "SG", "Singapore", false, "2025-03-10", "2025-03-14"),
            stay("ST-7219", "NO", "Norway", true, "2024-11-04", "2024-11-15"),
        ],
        "IN-20877": [
            stay("ST-8804", "SG", "Singapore", false, "2026-01-19", "2026-01-23"),
            stay("ST-8120", "DE", "Germany", true, "2025-07-07", "2025-07-11"),
        ],
        "IN-19650": [
            stay("ST-9101", "NL", "Netherlands", true, "2026-03-04", null),
            stay("ST-8431", "NL", "Netherlands", true, "2025-09-15", "2025-10-10"),
            stay("ST-7993", "DE", "Germany", true, "2025-06-02", "2025-06-13"),
        ],
        "IN-21202": [
            stay("ST-8895", "NL", "Netherlands", true, "2026-01-12", "2026-01-30"),
        ],
        "IN-18344": [
            stay("ST-9055", "SA", "Saudi Arabia", false, "2026-02-22", "2026-02-27"),
            stay("ST-8570", "ES", "Spain", true, "2025-10-20", "2025-10-24"),
        ],
        "IN-22015": [
            stay("ST-9012", "OM", "Oman", false, "2026-02-09", "2026-03-06"),
        ],
        "IN-20119": [],
        "IN-21748": [
            stay("ST-8339", "FI", "Finland", true, "2025-08-25", "2025-09-05"),
        ],
    };

    return {
        searchEmployees({ query }) {
            const q = query.trim().toLowerCase();
            return { employees: employees.filter(e => e.name.toLowerCase().includes(q)) };
        },
        getTravelHistory({ employeeId }) {
            if (!history[employeeId]) throw new Error("Unknown employee id " + employeeId);
            return { employeeId, stays: history[employeeId] };
        },
    };
}
