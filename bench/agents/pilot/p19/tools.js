(now) => {
    const people = {
        lena: { id: "emp_02", name: "Lena Vogt" },
        marta: { id: "emp_04", name: "Marta Kowalczyk" },
        jonas: { id: "emp_07", name: "Jonas Albrecht" },
        priya: { id: "emp_09", name: "Priya Raman" },
        tomas: { id: "emp_11", name: "Tomás Herrera" },
        sofie: { id: "emp_12", name: "Sofie Brandt" },
    };
    const rows = [
        [2081, "marta", "Travel", "Deutsche Bahn", 129.90, "2026-10-28", "2026-10-29", "paid", null],
        [2082, "jonas", "Meals", "Café Morgenrot", 23.40, "2026-10-30", "2026-11-02", "paid", null],
        [2083, "priya", "Software", "Figma", 45.00, "2026-11-01", "2026-11-02", "paid", null],
        [2084, "jonas", "Travel", "Deutsche Bahn", 87.50, "2026-11-03", "2026-11-04", "paid", null],
        [2085, "marta", "Meals", "Trattoria Lucia", 64.20, "2026-11-03", "2026-11-04", "paid", null],
        [2086, "lena", "Office supplies", "Staples", 38.75, "2026-11-04", "2026-11-04", "paid", null],
        [2087, "tomas", "Travel", "Hotel Elbblick", 218.00, "2026-11-05", "2026-11-09", "paid", null],
        [2088, "tomas", "Meals", "Fischküche Elbe", 31.60, "2026-11-05", "2026-11-09", "paid", null],
        [2089, "lena", "Postage", "DHL", 16.49, "2026-11-06", "2026-11-06", "paid", null],
        [2090, "priya", "Training", "Architektenkammer Hessen", 340.00, "2026-11-09", "2026-11-10", "approved", "Agreed in the yearly review"],
        [2091, "jonas", "Meals", "Lieferando", 27.80, "2026-11-10", "2026-11-11", "rejected", "Lunch at the office is not covered"],
        [2092, "marta", "Office supplies", "Modulor", 72.15, "2026-11-10", "2026-11-11", "approved", null],
        [2093, "sofie", "Travel", "Taxi Frankfurt", 34.60, "2026-11-11", "2026-11-12", "approved", null],
        [2094, "sofie", "Client gifts", "Weinhandlung Kessler", 89.00, "2026-11-12", "2026-11-12", "approved", null],
        [2095, "priya", "Software", "Adobe", 61.95, "2026-11-12", "2026-11-13", "paid", null],
        [2096, "tomas", "Travel", "Lufthansa", 264.30, "2026-11-16", "2026-11-17", "approved", null],
        [2097, "tomas", "Travel", "Lufthansa", 264.30, "2026-11-16", "2026-11-18", "rejected", "Handed in twice, see EXP-2096"],
        [2098, "lena", "Postage", "Deutsche Post", 9.60, "2026-11-17", "2026-11-17", "approved", null],
        [2099, "jonas", "Meals", "Café Morgenrot", 18.90, "2026-11-18", "2026-11-19", "approved", null],
        [2100, "sofie", "Meals", "Restaurant Zur Linde", 142.50, "2026-11-19", "2026-11-20", "submitted", null],
        [2101, "marta", "Office supplies", "Modulor", 24.10, "2026-11-20", "2026-11-23", "submitted", null],
        [2102, "priya", "Training", "Udemy", 84.99, "2026-11-23", "2026-11-23", "submitted", null],
        [2103, "lena", "Client gifts", "Blumen Hartmann", 46.50, "2026-11-24", "2026-11-24", "submitted", null],
        [2104, "jonas", "Travel", "Shell", 58.72, "2026-11-25", "2026-11-26", "submitted", null],
        [2105, "sofie", "Software", "Miro", 16.00, "2026-11-26", "2026-11-26", "rejected", "Please use the company licence"],
        [2106, "tomas", "Meals", "Bäckerei Huth", 12.35, "2026-11-27", "2026-11-30", "submitted", null],
        [2107, "marta", "Travel", "Deutsche Bahn", 104.80, "2026-11-30", "2026-12-01", "submitted", null],
        [2108, "lena", "Office supplies", "Staples", 19.99, "2026-12-01", "2026-12-01", "submitted", null],
        [2109, "jonas", "Meals", "Trattoria Lucia", 41.00, "2026-12-01", "2026-12-02", "submitted", null],
    ];
    const claims = rows.map(([number, who, category, merchant, amount, expenseDate, submittedOn, status, note]) => ({
        id: "EXP-" + number,
        employee: people[who],
        category,
        merchant,
        amount,
        expenseDate,
        submittedOn,
        status,
        note,
    }));
    return {
        listExpenseClaims({ from, to, status, employeeId }) {
            return {
                claims: claims.filter(c =>
                    (!from || c.expenseDate >= from) &&
                    (!to || c.expenseDate <= to) &&
                    (!status || c.status === status) &&
                    (!employeeId || c.employee.id === employeeId)),
            };
        },
    };
}
