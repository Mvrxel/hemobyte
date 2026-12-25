(now) => {
    const owners = {
        IT: "s.baumann@lindner-pumpen.example",
        Marketing: "c.reuter@lindner-pumpen.example",
        HR: "a.yilmaz@lindner-pumpen.example",
        Finance: "m.hartwig@lindner-pumpen.example",
        Facilities: "j.pohl@lindner-pumpen.example",
        Sales: "k.engel@lindner-pumpen.example",
    };
    // title, counterparty, department, type, status, start, end, annual value, personal data, agreement signed on
    const rows = [
        ["Cloud hosting", "Nimbora Cloud GmbH", "IT", "supplier", "active", "2023-07-01", "2027-06-30", 186000, true, "2023-06-21"],
        ["Helpdesk software", "Ticketwerk AG", "IT", "supplier", "active", "2024-10-01", null, 14400, true, null],
        ["Laptop leasing", "Rentatec Leasing GmbH", "IT", "supplier", "active", "2025-03-01", "2028-02-29", 73200, false, null],
        ["Email archiving", "Postarc Ltd", "IT", "supplier", "active", "2024-03-01", null, 9800, true, "2024-02-14"],
        ["Server monitoring", "Pulsegrid Inc.", "IT", "supplier", "active", "2025-06-15", "2027-06-14", 11500, true, null],
        ["Office printers", "Druckhaus Keller", "IT", "supplier", "active", "2022-01-01", "2026-12-31", 18600, false, null],
        ["CRM licence (old system)", "Contaq Software GmbH", "IT", "supplier", "expired", "2019-01-01", "2025-12-31", 42000, true, "2019-05-20"],
        ["Identity management", "Keyring Systems", "IT", "supplier", "active", "2026-02-01", "2029-01-31", 27900, true, null],
        ["Penetration tests 2027", "Redfort Security", "IT", "supplier", "draft", "2027-01-15", "2027-12-31", 35000, true, null],
        ["Backup storage", "Safehaven Data B.V.", "IT", "supplier", "active", "2025-11-01", null, 21600, true, null],
        ["Newsletter tool", "Briefly Mail", "Marketing", "supplier", "active", "2024-05-01", null, 5900, true, null],
        ["Web analytics", "Clickmeter SAS", "Marketing", "supplier", "active", "2025-02-01", "2027-01-31", 8400, true, "2025-01-20"],
        ["Trade fair stand 2026", "Messebau Lorenz", "Marketing", "supplier", "active", "2026-01-10", "2026-12-31", 64000, false, null],
        ["Customer survey panel", "Opinia Research", "Marketing", "supplier", "active", "2026-04-01", "2027-03-31", 19500, true, null],
        ["Photo library", "Bildwerk Archiv", "Marketing", "supplier", "active", "2023-09-01", null, 3600, false, null],
        ["Loyalty programme for installers", "Punkto Rewards GmbH", "Marketing", "supplier", "active", "2025-08-01", "2027-07-31", 31000, true, null],
        ["Print advertising", "Stadtkurier Verlag", "Marketing", "supplier", "terminated", "2022-01-01", "2024-06-30", 12000, false, null],
        ["Social media agency", "Lautstark Agentur", "Marketing", "supplier", "active", "2024-09-15", null, 48000, true, "2024-09-03"],
        ["Event app", "Gatherly", "Marketing", "supplier", "expired", "2025-04-01", "2025-10-31", 4200, true, null],
        ["Payroll processing", "Lohnplus Services", "HR", "supplier", "active", "2023-01-01", null, 38400, true, "2022-12-01"],
        ["Applicant tracking", "Hirewell GmbH", "HR", "supplier", "active", "2025-09-01", "2027-08-31", 13200, true, null],
        ["Company doctor", "Praxis Dr. Medicus & Kollegen", "HR", "supplier", "active", "2023-04-01", null, 16800, true, "2023-03-15"],
        ["Language courses", "Parlando Sprachschule", "HR", "supplier", "active", "2026-01-01", "2026-12-31", null, true, null],
        ["Team days", "Bergluft Events", "HR", "supplier", "terminated", "2024-02-01", "2025-01-31", 9500, false, null],
        ["Meal vouchers", "Mahlzeit Karten AG", "HR", "supplier", "active", "2025-06-01", null, 87000, true, "2025-05-08"],
        ["Training platform", "Lernraum Online", "HR", "supplier", "draft", "2027-01-01", "2028-12-31", 15000, true, null],
        ["Review of contract templates", "Kanzlei Voss & Partner", "HR", "supplier", "active", "2026-08-01", "2027-07-31", 7500, false, null],
        ["Annual audit", "Treuhand Falk & Cie", "Finance", "supplier", "active", "2025-11-15", "2028-11-14", 54000, true, "2025-10-30"],
        ["Expense cards", "Paycircle", "Finance", "supplier", "active", "2026-03-01", null, 6200, true, null],
        ["Credit checks", "Bonitas Auskunft", "Finance", "supplier", "active", "2024-07-01", null, null, true, "2024-06-11"],
        ["Invoice scanning", "Scanfix", "Finance", "supplier", "expired", "2021-10-01", "2024-09-30", 8800, true, null],
        ["Trade credit insurance", "Nordsee Versicherung", "Finance", "supplier", "active", "2024-01-01", "2026-12-31", 29500, false, null],
        ["Office cleaning", "Blitzblank Service", "Facilities", "supplier", "active", "2024-04-01", null, 58800, false, null],
        ["Visitor registration", "Frontdesk Systems", "Facilities", "supplier", "active", "2025-09-01", null, 4800, true, "2025-08-19"],
        ["Lift maintenance", "Aufzug Brandl", "Facilities", "supplier", "active", "2020-05-01", null, 7400, false, null],
        ["Electricity", "Stadtwerke Süd", "Facilities", "supplier", "active", "2026-01-01", "2027-12-31", null, false, null],
        ["Security guards", "Wachdienst Kessler", "Facilities", "supplier", "active", "2023-12-01", "2026-11-30", 96000, true, "2023-11-27"],
        ["Waste disposal", "Entsorgung Huber", "Facilities", "supplier", "terminated", "2021-01-01", "2025-03-31", 11200, false, null],
        ["Coffee machines", "Röstwerk Automaten", "Facilities", "supplier", "active", "2025-01-01", null, 6900, false, null],
        ["CRM system", "Contaq Cloud GmbH", "Sales", "supplier", "active", "2026-01-01", "2028-12-31", 66000, true, "2025-12-18"],
        ["Lead database", "Kontaktpool", "Sales", "supplier", "active", "2025-10-01", null, 10800, true, null],
        ["Call recording", "Voxtrail", "Sales", "supplier", "active", "2026-05-01", "2027-04-30", 7200, true, null],
        ["App for field visits", "Routello", "Sales", "supplier", "active", "2024-11-01", null, 9900, true, null],
        ["Quote software", "Angebot24", "Sales", "supplier", "active", "2025-04-01", "2027-03-31", 12600, true, null],
        ["Company cars", "Autohaus Reiter", "Sales", "supplier", "active", "2024-06-01", "2027-05-31", 142000, false, null],
        ["Webinar platform", "Roomcast", "Sales", "supplier", "active", "2026-09-01", null, 3400, true, null],
        ["Telephone campaign", "Dialog Direkt", "Sales", "supplier", "terminated", "2025-02-01", "2025-05-15", 22000, true, null],
        ["Framework agreement for pumps", "Baumarkt Ring eG", "Sales", "customer", "active", "2025-01-01", "2026-12-31", 410000, true, null],
        ["Maintenance of waterworks", "Stadt Lindenau", "Sales", "customer", "active", "2024-04-15", null, 118000, true, "2024-04-02"],
        ["Remote monitoring of heating pumps", "Klinikum Westend", "Sales", "customer", "active", "2026-07-01", "2029-06-30", 52000, false, null],
        ["Pool equipment", "Hotel Seeblick", "Sales", "customer", "expired", "2023-05-01", "2025-04-30", 16500, false, null],
    ];
    const contracts = rows
        .map(([title, counterparty, department, type, status, startDate, endDate, annualValue, involvesPersonalData, dpaSignedOn], i) => ({
            id: "C-" + (2100 + (i * 20) % 51),
            title, counterparty, type, department, owner: owners[department], status, startDate, endDate, annualValue, involvesPersonalData, dpaSignedOn,
        }))
        .sort((a, b) => (a.id < b.id ? -1 : 1));
    return {
        listContracts({ type, status, department, page = 1 }) {
            const found = contracts.filter(c => (!type || c.type === type) && (!status || c.status === status) && (!department || c.department === department));
            return { contracts: found.slice((page - 1) * 20, page * 20), total: found.length, nextPage: page * 20 < found.length ? page + 1 : null };
        },
    };
}
