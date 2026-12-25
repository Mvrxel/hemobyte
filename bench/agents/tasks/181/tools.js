(now) => {
    const clients = [
        ["c_101", "Bakkerij Smit", "Joke Smit", "info@bakkerijsmit.example", 25, "month", "2019-04-01"],
        ["c_102", "Tandartspraktijk De Linde", "Karim Bouzid", "praktijk@delinde.example", 480, "year", "2020-09-15"],
        ["c_103", "Fietsenmakerij Vos", "Henk Vos", "henk@fietsenvos.example", 15, "month", "2018-02-12"],
        ["c_104", "Koor Cantabile", "Marijke de Boer", "secretaris@koorcantabile.example", null, null, "2017-11-03"],
        ["c_105", "Van Dam Makelaars", "Sophie van Dam", "sophie@vandammakelaars.example", 90, "month", "2021-06-21"],
        ["c_106", "Yogastudio Noord", "Eline Postma", "hallo@yoganoord.example", 180, "year", "2022-01-10"],
        ["c_107", "Camping De Wielewaal", "Ton Verhagen", "receptie@dewielewaal.example", 45, "month", "2020-03-02"],
        ["c_108", "Drukkerij Hoekstra", "Sjoerd Hoekstra", "sjoerd@drukkerijhoekstra.example", 35, "month", "2019-10-28"],
        ["c_109", "Stichting Buurttuin Oost", "Fatima El Amrani", "bestuur@buurttuinoost.example", 60, "year", "2023-05-17"],
        ["c_110", "Notariskantoor Meijer", "Paul Meijer", "kantoor@notarismeijer.example", 75, "month", "2021-12-06"],
        ["c_111", "Kapsalon Knip", "Daphne Kuipers", "daphne@kapsalonknip.example", 12, "month", "2018-08-20"],
    ].map(c => ({ id: c[0], name: c[1], contactName: c[2], email: c[3], hostingFee: c[4] === null ? null : { amount: c[4], per: c[5] }, clientSince: c[6] }));
    const projects = [
        ["p_201", "Website bakery", "c_101", "bakkerij-smit", "active"],
        ["p_202", "Website and patient forms", "c_102", "de-linde", "active"],
        ["p_203", "Web shop bikes", "c_103", "vos-shop", "active"],
        ["p_204", "Choir website with recordings", "c_104", "cantabile", "active"],
        ["p_205", "House listings", "c_105", "van-dam", "active"],
        ["p_206", "Timetable and class videos", "c_106", "yoga-noord", "active"],
        ["p_207", "Campsite website", "c_107", "wielewaal-site", "active"],
        ["p_208", "Campsite booking", "c_107", "wielewaal-booking", "active"],
        ["p_209", "Upload of print files", "c_108", "hoekstra", "active"],
        ["p_210", "Garden calendar", "c_109", "buurttuin", "active"],
        ["p_211", "Notary website", "c_110", "meijer", "active"],
        ["p_212", "Notary client portal, test version", "c_110", "meijer-test", "archived"],
        ["p_213", "Website hair salon", "c_111", "knip", "archived"],
    ].map(p => ({ id: p[0], name: p[1], clientId: p[2], tag: p[3], status: p[4] }));
    const january = [
        ["Server S, bakkerij-smit-1", "server", "bakkerij-smit", 5.83],
        ["Daily backup", "backup", "bakkerij-smit", 1.17],
        ["Server M, linde-1", "server", "de-linde", 11.66],
        ["Database S", "database", "de-linde", 14.9],
        ["Daily backup", "backup", "de-linde", 2.33],
        ["Storage 155 GB", "storage", "de-linde", 3.1],
        ["Server M, vos-1", "server", "vos-shop", 11.66],
        ["Database S", "database", "vos-shop", 14.9],
        ["Daily backup", "backup", "vos-shop", 2.33],
        ["Server XS, choir", "server", "cantabile", 3.92],
        ["Storage 73 GB", "storage", "cantabile", 1.46],
        ["Daily backup", "backup", "cantabile", 0.78],
        ["Server L, vandam-1", "server", "van-dam", 23.32],
        ["Database M", "database", "van-dam", 29.8],
        ["Storage 432 GB", "storage", "van-dam", 8.64],
        ["Daily backup", "backup", "van-dam", 4.66],
        ["Server S, yoga", "server", "yoga-noord", 5.83],
        ["Daily backup", "backup", "yoga-noord", 1.17],
        ["Storage 596 GB", "storage", "yoga-noord", 11.92],
        ["Server S, wielewaal-site", "server", "wielewaal-site", 5.83],
        ["Daily backup", "backup", "wielewaal-site", 1.17],
        ["Server M, wielewaal-booking", "server", "wielewaal-booking", 11.66],
        ["Database S", "database", "wielewaal-booking", 14.9],
        ["Daily backup", "backup", "wielewaal-booking", 2.33],
        ["Server M, hoekstra-1", "server", "hoekstra", 11.66],
        ["Storage 1,202 GB", "storage", "hoekstra", 24.05],
        ["Daily backup", "backup", "hoekstra", 2.33],
        ["Server XS, buurttuin", "server", "buurttuin", 3.92],
        ["Daily backup", "backup", "buurttuin", 0.78],
        ["Server L, meijer-1", "server", "meijer", 23.32],
        ["Database S", "database", "meijer", 14.9],
        ["Daily backup", "backup", "meijer", 4.66],
        ["Server M, meijer-test", "server", "meijer-test", 11.66],
        ["Server S, knip", "server", "knip", 5.83],
        ["Daily backup", "backup", "knip", 1.17],
        ["Server S, tools", "server", null, 5.83],
        ["Domain bosma-web.example", "domain", null, 1.1],
        ["Server XS, playground", "server", null, 3.92],
    ];
    const february = [
        ...january.slice(0, 16),
        ["Extra traffic 540 GB", "traffic", "van-dam", 5.39],
        ...january.slice(16, 24),
        ["Extra traffic 1,250 GB", "traffic", "wielewaal-booking", 12.46],
        ...january.slice(24),
        ["Credit for the outage on 9 February", "credit", "hoekstra", -5],
        ["Credit for the outage on 9 February", "credit", null, -2.5],
    ];
    const bill = (month, invoiceNumber, rows) => {
        let cents = 0;
        for (const r of rows) cents += Math.round(r[3] * 100);
        return {
            month,
            invoiceNumber,
            lines: rows.map((r, i) => ({ id: invoiceNumber + "-" + (i + 1), description: r[0], kind: r[1], projectTag: r[2], amount: r[3] })),
            total: cents / 100,
        };
    };
    const bills = [bill("2026-01", "R0098114", january), bill("2026-02", "R0099672", february)];
    return {
        listClients() {
            return { clients };
        },
        listProjects({ status }) {
            return { projects: projects.filter(p => !status || p.status === status) };
        },
        getHostingBill({ month }) {
            const found = bills.find(b => b.month === month);
            if (!found) throw new Error("No bill for " + month);
            return found;
        },
    };
}
