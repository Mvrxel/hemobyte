(now) => {
    const rows = [
        ["C-2019-0032", "Document archive and scanning", "Stadtwerke Osnabrück", "active", "2020-01-01", "2026-12-31", "automatic", 12, 6, 84000, "Jutta Lammers"],
        ["C-2019-0058", "Managed print services", "Landkreis Harburg", "expired", "2019-10-01", "2024-09-30", "automatic", 12, 3, 39600, "Jutta Lammers"],
        ["C-2020-0011", "Patient file digitisation", "Universitätsklinikum Gießen", "active", "2020-10-01", "2026-09-30", "automatic", 12, 3, 212500, "Deniz Aksoy"],
        ["C-2020-0047", "Mailroom services", "Stadt Wolfsburg", "active", "2020-09-01", "2026-08-31", "manual", null, null, 57200, "Jutta Lammers"],
        ["C-2020-0063", "Managed print services", "Handwerkskammer Dortmund", "active", "2021-01-01", "2026-12-31", "automatic", 12, 3, 28900, "Sven Holthaus"],
        ["C-2021-0009", "Document archive and scanning", "Landeshauptstadt Kiel", "active", "2021-09-01", "2026-08-31", "automatic", 12, 3, 96400, "Jutta Lammers"],
        ["C-2021-0022", "Patient file digitisation", "Klinikum Bremerhaven", "terminated", "2021-10-01", "2026-09-30", "automatic", 12, 3, 74300, "Deniz Aksoy"],
        ["C-2021-0040", "Managed print services", "Bezirk Oberbayern", "active", "2021-08-01", "2026-07-31", "automatic", 24, 3, 118000, "Marlies Huber"],
        ["C-2021-0071", "Student ID card printing", "Studierendenwerk Göttingen", "active", "2022-04-01", "2027-03-31", "automatic", 12, 6, 16750, "Sven Holthaus"],
        ["C-2022-0005", "Visitor badge system", "Flughafen Nürnberg", "active", "2022-10-01", "2026-09-30", "none", null, null, 43900, "Marlies Huber"],
        ["C-2022-0018", "Plan archive", "Wasserverband Eifel-Rur", "active", "2022-07-15", "2026-07-14", "automatic", 12, 1, 21300, "Sven Holthaus"],
        ["C-2022-0026", "Mailroom services", "Stadt Kassel", "active", "2022-10-16", "2026-10-15", "automatic", 12, 4, 65800, "Sven Holthaus"],
        ["C-2022-0039", "Newspaper digitisation", "Landesbibliothek Oldenburg", "active", "2022-07-01", "2026-06-30", "automatic", 12, 3, 33400, "Jutta Lammers"],
        ["C-2022-0054", "Managed print services", "Kreis Unna", "active", "2022-10-01", "2026-09-30", "manual", null, 3, 47150, "Sven Holthaus"],
        ["C-2023-0012", "Ticket and badge printing", "Messe Karlsruhe", "active", "2023-01-01", "2026-12-31", "automatic", 12, 6, 58600, "Marlies Huber"],
        ["C-2023-0027", "Document archive and scanning", "Jobcenter Halle", "active", "2023-11-01", "2026-10-31", "automatic", 12, 3, 72000, "Deniz Aksoy"],
        ["C-2023-0044", "Managed print services", "Hochschule Fulda", "active", "2023-08-23", "2026-08-22", "automatic", 12, 2, 36700, "Deniz Aksoy"],
        ["C-2024-0003", "Plan archive", "Regionalverband Ruhr", "draft", "2025-01-01", "2026-12-31", "automatic", 12, 6, 52000, "Sven Holthaus"],
        ["C-2024-0019", "Mailroom services", "Stadt Erlangen", "active", "2024-04-01", null, "none", null, 3, 40800, "Marlies Huber"],
        ["C-2024-0031", "Season ticket printing", "Zoo Leipzig", "active", "2024-08-20", "2026-08-19", "automatic", 12, 3, 18200, "Deniz Aksoy"],
        ["C-2024-0052", "Plan archive", "Deichverband Wesermarsch", "active", "2024-07-01", "2027-06-30", "automatic", 24, 12, 14900, "Jutta Lammers"],
        ["C-2025-0008", "Managed print services", "Stadt Passau", "active", "2025-02-01", "2027-01-31", "automatic", 12, 6, 31600, "Marlies Huber"],
        ["C-2025-0016", "Managed print services", "Landkreis Harburg", "active", "2025-10-01", "2027-09-30", "automatic", 12, 3, 41250, "Jutta Lammers"],
        ["C-2025-0037", "Patient file digitisation, second site", "Klinikum Bremerhaven", "active", "2025-11-02", "2026-11-01", "automatic", 12, 4, 26800, "Deniz Aksoy"],
    ];
    const contracts = rows.map(r => ({
        id: r[0], title: r[1], customerName: r[2], status: r[3], startDate: r[4], endDate: r[5],
        renewal: r[6], renewalTermMonths: r[7], noticeMonths: r[8], annualValue: r[9], accountManager: r[10],
    }));
    return {
        listContracts({ status, page = 1 } = {}) {
            const found = contracts.filter(c => !status || c.status === status);
            return {
                contracts: found.slice((page - 1) * 10, page * 10).map(c => ({ ...c })),
                total: found.length,
                nextPage: page * 10 < found.length ? page + 1 : null,
            };
        },
    };
}
