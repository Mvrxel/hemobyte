(now) => {
    const rows = [
        ["ST-014", "Albion Street Primary", "22 Albion Street", 1, "installed", "2026-02-09", "tech-3", "Moira Kane", "555-0141", 14],
        ["ST-027", "Ashgrove Secondary", "1 Ashgrove Avenue", 2, "confirmed", "2026-04-28", "tech-1", "Peter Lund", "555-0127", 46],
        ["ST-031", "Bellfield Primary", "85 Bellfield Road", 2, "confirmed", "2026-04-13", "tech-3", "Joan Imrie", "555-0131", 12],
        ["ST-008", "Canal View Primary", "3 Towpath Lane", 1, "installed", "2026-02-16", "tech-1", "Derek Shaw", null, 16],
        ["ST-040", "Castlehill Primary", "60 Castlehill Rise", 3, "planned", null, "tech-2", "Aileen Burns", "555-0140", 15],
        ["ST-019", "Dunmore Academy", "200 Dunmore Road", 2, "confirmed", "2026-05-04", "tech-2", "Kofi Mensah", "555-0119", 58],
        ["ST-022", "Eastbank Primary", "17 Quay Street", 2, "postponed", null, "tech-3", "Sandra Pike", "555-0122", 11],
        ["ST-035", "Fernlea Special School", "9 Fernlea Gardens", 2, "confirmed", "2026-04-15", "tech-1", "Ruth Adler", "555-0135", 18],
        ["ST-011", "Greenhill Primary", "41 Greenhill Terrace", 1, "installed", "2026-03-02", "tech-2", "Tom Baird", "555-0111", 13],
        ["ST-044", "Hawthorn Secondary", "5 Mill Brae", 3, "planned", "2026-06-15", "tech-1", "Lorna Reid", "555-0144", 51],
        ["ST-029", "Holy Cross Primary", "112 Main Street", 2, "confirmed", "2026-04-20", "tech-3", "Declan Burke", null, 14],
        ["ST-016", "Kingsway Primary", "74 Kingsway", 2, "confirmed", "2026-05-11", "tech-2", "Anjali Menon", "555-0116", 15],
        ["ST-047", "Lochside Primary", "2 Shore Road", 3, "planned", null, "tech-3", "Craig Nolan", "555-0147", 9],
        ["ST-033", "Meadowpark Nursery", "28 Meadowpark Drive", 2, "confirmed", "2026-04-14", "tech-3", "Isla Grant", "555-0133", 6],
        ["ST-024", "Northfield Secondary", "300 Northfield Road", 2, "postponed", "2026-09-07", "tech-1", "Hugh Tennant", "555-0124", 49],
        ["ST-038", "Orchard Primary", "13 Orchard Way", 2, "confirmed", "2026-05-06", "tech-1", "Petra Novak", "555-0138", 17],
        ["ST-005", "Riverside Academy", "90 Riverside Drive", 1, "installed", "2026-02-23", "tech-2", "Neil Osborne", "555-0105", 55],
        ["ST-021", "St. Brendan's Primary", "8 Chapel Lane", 2, "confirmed", "2026-04-22", "tech-2", "Una McBride", "555-0121", 12],
        ["ST-049", "Thornwood Primary", "31 Thornwood Crescent", 3, "planned", "2026-06-22", "tech-2", "Sean Duffy", "555-0149", 14],
        ["ST-036", "Westerton Primary", "56 Westerton Avenue", 2, "confirmed", "2026-05-18", "tech-3", "Grace Obi", "555-0136", 16],
    ];
    const sites = rows.map(([id, name, address, wave, status, installationDate, technicianId, contactName, contactPhone, accessPoints]) =>
        ({ id, name, address, wave, status, installationDate, technicianId, contactName, contactPhone, accessPoints }));
    const technicians = ["tech-1", "tech-2", "tech-3"];
    const tasks = [];
    return {
        listSites({ wave }) {
            return { sites: sites.filter(s => wave === undefined || s.wave === wave) };
        },
        createTask({ title, siteId = null, assigneeId = null, dueDate = null }) {
            if (!title) throw new Error("A task needs a title");
            if (siteId !== null && !sites.some(s => s.id === siteId)) throw new Error("Unknown site: " + siteId);
            if (assigneeId !== null && technicians.indexOf(assigneeId) < 0) throw new Error("Unknown assignee: " + assigneeId);
            const task = { id: "WR-" + (612 + tasks.length), title, siteId, assigneeId, dueDate, status: "open" };
            tasks.push(task);
            return task;
        },
    };
}
