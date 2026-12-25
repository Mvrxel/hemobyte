(now) => {
    const departments = [
        { id: "D-110", name: "Finance", costCentre: "4110", headName: "Carla Mendes" },
        { id: "D-120", name: "Human Resources", costCentre: "4120", headName: "Bernd Altmann" },
        { id: "D-210", name: "Customer Support", costCentre: "5210", headName: "Vera Nikolova" },
        { id: "D-220", name: "Field Service", costCentre: "5220", headName: null },
    ];
    const rows = [
        ["D-110", "Carla Mendes", "Head of Finance", "permanent", 92000, 100, "2014-05-01", null, null],
        ["D-110", "Georg Thaler", "Accountant", "permanent", 48600, 100, "2019-02-01", null, null],
        ["D-110", "Ines Duarte", "Accountant", "fixed_term", 45200, 80, "2025-11-01", null, "2027-10-31"],
        ["D-120", "Bernd Altmann", "Head of HR", "permanent", 88000, 100, "2016-09-01", null, null],
        ["D-120", "Petra Novak", "HR Generalist", "permanent", 46900, 60, "2020-03-16", null, null],
        ["D-210", "Vera Nikolova", "Head of Customer Support", "permanent", 71500, 100, "2015-01-12", null, null],
        ["D-210", "Dario Conti", "Team Lead", "permanent", 49800, 100, "2017-06-01", null, null],
        ["D-210", "Sophie Lambert", "Team Lead", "permanent", 48400, 80, "2018-10-15", null, null],
        ["D-210", "Mirko Jovanovic", "Senior Support Agent", "permanent", 39600, 100, "2018-03-01", null, null],
        ["D-210", "Agnieszka Wrona", "Senior Support Agent", "permanent", 40200, 100, "2019-05-20", null, null],
        ["D-210", "Peter Szabo", "Senior Support Agent", "permanent", 38900, 100, "2020-01-07", "2026-09-28", "2026-12-31"],
        ["D-210", "Clara Hoffmann", "Support Agent", "permanent", 33200, 75, "2021-04-01", null, null],
        ["D-210", "Mohamed Saidi", "Support Agent", "permanent", 32800, 100, "2021-08-16", null, null],
        ["D-210", "Elena Popescu", "Support Agent", "permanent", 32800, 100, "2022-02-01", null, null],
        ["D-210", "Jan Verhoeven", "Support Agent", "permanent", 34900, 100, "2020-11-02", null, null],
        ["D-210", "Lucie Marchand", "Support Agent", "permanent", 31900, 50, "2023-01-16", null, null],
        ["D-210", "Nils Andersson", "Support Agent", "permanent", 31900, 100, "2023-05-02", null, null],
        ["D-210", "Beatriz Lopes", "Support Agent", "fixed_term", 31200, 100, "2025-07-01", null, "2027-06-30"],
        ["D-210", "Artem Koval", "Support Agent", "fixed_term", 31200, 100, "2026-02-02", null, "2027-01-31"],
        ["D-210", "Rosa Greco", "Support Agent", "permanent", 32400, 60, "2022-09-12", null, null],
        ["D-210", "Daniel Fabian", "Knowledge Base Editor", "permanent", 37500, 80, "2019-12-01", null, null],
        ["D-210", "Mia Schreiber", "Apprentice", "apprentice", 14700, 100, "2025-09-01", null, "2028-08-31"],
        ["D-210", "Hassan Rahimi", "Support Agent", "permanent", 31200, 100, "2024-03-18", "2026-10-01", "2026-11-30"],
        ["D-210", "Judith Kern", "Quality Analyst", "permanent", 42300, 90, "2018-07-01", null, null],
        ["D-220", "Tomas Kral", "Service Technician", "permanent", 43800, 100, "2016-04-01", null, null],
        ["D-220", "Oliver Stein", "Service Technician", "permanent", 42100, 100, "2021-10-01", null, null],
        ["D-220", "Marek Hudak", "Dispatcher", "permanent", 36700, 100, "2022-06-15", null, null],
    ];
    const contracts = rows.map(([departmentId, employeeName, jobTitle, type, fullTimeSalary, workingTimePercent, startedOn, noticeGivenOn, endsOn], i) => ({
        departmentId,
        contract: {
            id: "CT-" + (7301 + i * 7), employeeId: "M" + (20415 + i * 13), employeeName, jobTitle, type,
            fullTimeSalary, workingTimePercent, startedOn, noticeGivenOn, endsOn,
        },
    }));
    return {
        listDepartments() {
            return { departments };
        },
        listContracts({ departmentId }) {
            if (!departments.some(d => d.id === departmentId)) throw new Error("Department not found: " + departmentId);
            return { contracts: contracts.filter(c => c.departmentId === departmentId).map(c => c.contract) };
        },
    };
}
