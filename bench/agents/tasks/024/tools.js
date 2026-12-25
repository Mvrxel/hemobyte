(now) => {
    const departments = [
        { id: "dep_01", name: "Claims", head: "Birgit Oltmanns", costCentre: "4100" },
        { id: "dep_02", name: "Customer Service", head: "Ralf Petersen", costCentre: "4200" },
        { id: "dep_03", name: "Finance", head: "Ines Wolter", costCentre: "1300" },
        { id: "dep_04", name: "Human Resources", head: "Carsten Thiel", costCentre: "1400" },
        { id: "dep_05", name: "IT", head: "Dilek Aydin", costCentre: "1500" },
        { id: "dep_06", name: "Hospital Contracts", head: "Martin Seidel", costCentre: "4600" },
        { id: "dep_07", name: "Legal", head: "Henrike Bauer", costCentre: "1700" },
    ];
    const pattern = [1, 2, 1, 2, 5, 1, 2, 3, 6, 2, 1, 4, 5, 7];
    const firstNames = ["Anja", "Bernd", "Carla", "Dirk", "Elif", "Frank", "Gesa", "Holger", "Imke", "Jan", "Karin", "Lars",
        "Mona", "Nils", "Olga", "Paul", "Rieke", "Sven", "Tanja", "Uwe", "Vera", "Wiebke", "Yasmin", "Zoran"];
    const lastNames = ["Ahrens", "Bohlen", "Cordes", "Diekmann", "Ehlers", "Frerichs", "Gerdes", "Harms", "Ihnen", "Janssen",
        "Kruse", "Lampe", "Meiners", "Nolte", "Onken", "Peters", "Quast", "Renken", "Siemers", "Tapken", "Ulrich", "Voss",
        "Wessels", "Zimmer", "Albers", "Behrends", "Claasen", "Dreyer", "Eilers", "Folkerts", "Grote", "Hinrichs", "Kaya",
        "Lorenz", "Menke"];
    const sites = ["Oldenburg", "Oldenburg", "Bremen", "Oldenburg", "Osnabrueck"];

    // Out of 100 people in a department, how many open the November and the December issue.
    const openShare = {
        dep_01: [66, 47],
        dep_02: [52, 49],
        dep_03: [74, 74],
        dep_04: [90, 84],
        dep_05: [45, 33],
        dep_06: [50, 71],
        dep_07: [75, 50],
    };

    const employees = [];
    const november = [];
    const december = [];
    for (let i = 0; i < 168; i++) {
        const departmentId = "dep_0" + pattern[i % pattern.length];
        const first = firstNames[i % firstNames.length];
        const last = lastNames[i % lastNames.length];
        const id = "E" + (20410 + i * 3);
        const address = first.toLowerCase() + "." + last.toLowerCase() + "@nordwest-kasse.example";
        const left = i % 41 === 40;
        const joinedInNovember = i % 29 === 28;
        employees.push({ id, name: first + " " + last, address, departmentId, site: sites[i % sites.length], status: left ? "left" : "active" });
        const minute = 10 + (i * 7) % 50;
        const hour = 10 + i % 7;
        if (!joinedInNovember) {
            const bounced = i % 47 === 13;
            const opened = !bounced && (i * 37 + 11) % 100 < openShare[departmentId][0];
            november.push({
                employeeId: id, address, status: bounced ? "bounced" : "delivered",
                openedAt: opened ? "2026-11-0" + (4 + i % 3) + "T" + hour + ":" + minute + ":00Z" : null,
                openCount: opened ? 1 + i % 3 : 0, clickCount: opened && i % 4 === 0 ? 1 + i % 2 : 0,
            });
        }
        if (!left) {
            const bounced = i % 47 === 20;
            const opened = !bounced && (i * 53 + 29) % 100 < openShare[departmentId][1];
            december.push({
                employeeId: id, address, status: bounced ? "bounced" : "delivered",
                openedAt: opened ? "2026-12-0" + (2 + i % 3) + "T" + hour + ":" + minute + ":00Z" : null,
                openCount: opened ? 1 + i % 2 : 0, clickCount: opened && i % 5 === 0 ? 1 : 0,
            });
        }
    }

    const special = november.map((d, i) => ({
        ...d,
        openedAt: d.status === "delivered" && i % 10 < 8 ? "2026-11-18T14:" + (10 + i % 50) + ":00Z" : null,
        openCount: d.status === "delivered" && i % 10 < 8 ? 1 : 0,
        clickCount: 0,
    }));
    const october = november.filter((d, i) => i % 33 !== 5).map((d, i) => ({
        ...d,
        openedAt: d.status === "delivered" && i % 10 < 6 ? "2026-10-07T12:" + (10 + i % 50) + ":00Z" : null,
        openCount: d.status === "delivered" && i % 10 < 6 ? 1 : 0,
        clickCount: 0,
    }));
    const test = december.slice(3, 7).map(d => ({ ...d, status: "delivered", openedAt: "2026-12-01T15:20:00Z", openCount: 2, clickCount: 1 }));

    const deliveries = { nl_2612: december, nl_2612t: test, nl_2611s: special, nl_2611: november, nl_2610: october };
    const issues = [
        { id: "nl_2612", title: "Unter uns, December 2026", subjectLine: "Unter uns: bonus programme, winter party, new canteen", kind: "regular", sentAt: "2026-12-02T09:00:00Z" },
        { id: "nl_2612t", title: "Unter uns, December 2026", subjectLine: "[TEST] Unter uns: bonus programme, winter party", kind: "test", sentAt: "2026-12-01T14:40:00Z" },
        { id: "nl_2611s", title: "Special issue: move to the new building", subjectLine: "The move starts on 11 January", kind: "special", sentAt: "2026-11-18T13:00:00Z" },
        { id: "nl_2611", title: "Unter uns, November 2026", subjectLine: "Unter uns: flu jabs, job tickets, 25 years of service", kind: "regular", sentAt: "2026-11-04T09:00:00Z" },
        { id: "nl_2610", title: "Unter uns, October 2026", subjectLine: "Unter uns: staff survey, health day, parking", kind: "regular", sentAt: "2026-10-07T08:00:00Z" },
    ].map(issue => ({ ...issue, recipientCount: deliveries[issue.id].length }));

    const pageOf = (list, page) => ({ items: list.slice((page - 1) * 100, page * 100), nextPage: page * 100 < list.length ? page + 1 : null });

    return {
        listIssues({ sentFrom, sentTo } = {}) {
            return issues.filter(i => (!sentFrom || i.sentAt >= sentFrom) && (!sentTo || i.sentAt <= sentTo));
        },
        listDeliveries({ issueId, page = 1 }) {
            if (!deliveries[issueId]) throw new Error("Issue not found: " + issueId);
            const { items, nextPage } = pageOf(deliveries[issueId], page);
            return { deliveries: items, nextPage };
        },
        listEmployees({ departmentId, page = 1 } = {}) {
            const { items, nextPage } = pageOf(employees.filter(e => !departmentId || e.departmentId === departmentId), page);
            return { employees: items, nextPage };
        },
        listDepartments() {
            return departments;
        },
    };
}
