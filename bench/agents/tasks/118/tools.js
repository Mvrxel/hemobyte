(now) => {
    // server, role, drive, label, size, free
    const rows = [
        ["BK-CITY01", "backup", "B", "Backup set A", 40960, 1510],
        ["BK-CITY01", "backup", "R", "Backup set B", 40960, 9874],
        ["DB-CITY01", "database", "D", "Data", 2048, 702],
        ["DB-CITY01", "database", "L", "Logs", 512, 338],
        ["DB-CITY02", "database", "D", "Data", 3072, 266],
        ["DB-CITY02", "database", "L", "Logs", 512, 401],
        ["FS-ARCH01", "file", "D", "Records archive", 20480, 2310],
        ["FS-ARCH02", "file", "D", "Land register scans", 20480, null],
        ["FS-CITY01", "file", "D", "Building control", 4096, 212],
        ["FS-CITY01", "file", "E", "Planning", 8192, 1904],
        ["FS-CITY01", "file", "F", "Public works", 6144, 590],
        ["FS-CITY02", "file", "D", "Finance", 4096, 1230],
        ["FS-CITY02", "file", "E", "Human resources", 2048, 231],
        ["FS-CITY02", "file", "F", "Legal", 2048, 61],
        ["FS-CITY03", "file", "D", "Schools and youth", 10240, 870],
        ["FS-CITY03", "file", "E", "Parks", 3072, 1411],
        ["FS-CITY03", "file", "F", "Social services", 6144, 640],
        ["FS-HOME01", "file", "H", "Home drives", 8192, 3350],
        ["FS-MEDIA01", "file", "D", "Press office photos", 12288, 417],
        ["FS-MEDIA01", "file", "E", "Council recordings", 16384, 5220],
        ["MX-CITY01", "mail", "D", "Mailboxes 1", 4096, 988],
        ["MX-CITY01", "mail", "E", "Mailboxes 2", 4096, 355],
        ["WEB-CITY01", "web", "D", "Websites", 512, 214],
        ["WEB-CITY02", "web", "D", "Websites", 512, 219],
    ];
    const volumes = rows.map(([server, serverRole, driveLetter, label, sizeGb, freeGb], i) => ({
        id: "vol-" + (310 + i * 2),
        server,
        serverRole,
        driveLetter,
        label,
        sizeGb,
        freeGb,
        lastReportAt: freeGb === null ? "2026-11-21T23:05:00Z" : "2026-11-24T10:0" + (i % 6) + ":00Z",
    }));
    return {
        listVolumes({ serverRole }) {
            return { volumes: volumes.filter(v => !serverRole || v.serverRole === serverRole) };
        },
    };
}
