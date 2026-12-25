(now) => {
    const rows = [
        ["P-1003", "Marieke Visser", "Office Manager", "Facilities", "Rotterdam", 4, "4405", "+31 6 2281 4410", "active", [["first_aider", "2026-04-30"], ["fire_warden", "2026-12-31"]]],
        ["P-1008", "Pieter Hoekstra", "Senior Controller", "Finance", "Rotterdam", 4, "4411", "+31 6 5190 3327", "active", [["first_aider", "2026-02-28"]]],
        ["P-1011", "Anouk Jansen", "Legal Counsel", "Legal", "Rotterdam", 5, "4502", null, "active", []],
        ["P-1017", "Femke de Boer", "Payroll Specialist", "Finance", "Rotterdam", 4, "4417", "+31 6 1845 9072", "active", [["first_aider", "2027-01-31"]]],
        ["P-1022", "Bram Peeters", "Site Supervisor", "Operations", "Antwerp", 4, "6418", "+32 470 55 18 03", "active", [["first_aider", "2026-10-31"]]],
        ["P-1026", "Daan Smit", "Treasury Analyst", "Finance", "Rotterdam", 4, "4420", null, "active", [["fire_warden", "2026-08-31"]]],
        ["P-1031", "Sanne Kuipers", "Procurement Officer", "Procurement", "Rotterdam", 4, "4423", "+31 6 3074 6615", "on_leave", [["first_aider", "2026-12-31"]]],
        ["P-1034", "Ruben Mulder", "IT Support Engineer", "IT", "Rotterdam", 3, "4309", "+31 6 4417 2098", "active", [["first_aider", "2026-07-31"]]],
        ["P-1040", "Youssef El Amrani", "Buyer", "Procurement", "Rotterdam", 4, "4432", "+31 6 2960 7781", "active", [["evacuation_chair_operator", "2026-03-31"], ["first_aider", "2026-09-30"]]],
        ["P-1045", "Lieke van den Berg", "Recruiter", "Human Resources", "Utrecht", 4, "5414", null, "active", [["first_aider", "2027-02-28"]]],
        ["P-1049", "Thijs Bakker", "Accounts Payable Clerk", "Finance", "Rotterdam", 4, "4426", null, "active", []],
        ["P-1052", "Nadia Benali", "Contract Manager", "Procurement", "Rotterdam", 4, "4435", "+31 6 5533 1204", "active", []],
        ["P-1058", "Koen Willems", "Warehouse Planner", "Operations", "Antwerp", 1, "6107", "+32 471 20 64 91", "on_leave", [["fire_warden", "2026-11-30"]]],
        ["P-1063", "Joris van Dam", "Project Accountant", "Finance", "Rotterdam", 4, null, "+31 6 1299 8356", "active", [["first_aider", "2026-11-15"]]],
        ["P-1067", "Eline Postma", "HR Business Partner", "Human Resources", "Rotterdam", 5, "4511", "+31 6 4802 7713", "active", [["first_aider", "2026-06-30"]]],
        ["P-1070", "Mehmet Yilmaz", "Network Engineer", "IT", "Rotterdam", 3, "4314", "+31 6 2715 5540", "active", [["fire_warden", "2026-05-31"]]],
        ["P-1074", "Iris Vermeulen", "Trainee Controller", "Finance", "Rotterdam", 4, "4429", null, "active", [["first_aider", null]]],
        ["P-1079", "Hugo Claes", "Transport Coordinator", "Operations", "Antwerp", 2, "6203", null, "active", []],
        ["P-1083", "Wouter Dekker", "Field Auditor", "Finance", "Rotterdam", null, null, "+31 6 3390 1468", "active", [["first_aider", "2026-10-15"]]],
        ["P-1088", "Lotte Schouten", "Communications Adviser", "Communications", "Utrecht", 2, "5208", "+31 6 5021 9937", "active", []],
        ["P-1092", "Jasper Groen", "Facilities Technician", "Facilities", "Rotterdam", 0, "4001", "+31 6 1167 4025", "active", [["first_aider", "2026-08-31"], ["fire_warden", "2026-08-31"]]],
        ["P-1097", "Fatima Ouali", "Tax Adviser", "Finance", "Rotterdam", 4, "4438", null, "on_leave", []],
    ];
    const employees = rows.map(([id, fullName, jobTitle, department, office, floor, extension, mobile, status, roles]) => ({
        id, fullName, jobTitle, department, office, floor, extension, mobile,
        email: fullName.toLowerCase().split(" ").join(".") + "@maasdelta.example",
        status,
        safetyRoles: roles.map(([role, certifiedUntil]) => ({ role, certifiedUntil })),
    }));
    return {
        searchDirectory({ name, office, department }) {
            return {
                employees: employees.filter(e =>
                    (!name || e.fullName.toLowerCase().indexOf(name.toLowerCase()) >= 0) &&
                    (!office || e.office === office) &&
                    (!department || e.department === department)),
            };
        },
    };
}
