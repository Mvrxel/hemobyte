(now) => {
    const clients = [
        { id: "cl_01", name: "Bäckerei Holm", label: "holm", email: "buero@baeckerei-holm.de", since: "2021-03-01" },
        { id: "cl_02", name: "Nordlicht Yoga", label: "nordlicht", email: "hallo@nordlicht-yoga.de", since: "2022-09-15" },
        { id: "cl_03", name: "Praxis Dr. Ebert", label: "ebert", email: "praxis@dr-ebert.de", since: "2020-01-10" },
        { id: "cl_04", name: "Fahrschule Brandt", label: "brandt", email: null, since: "2023-05-02" },
        { id: "cl_05", name: "Ruderverein Kiel-Ost", label: "ruderverein", email: "vorstand@rv-kiel-ost.de", since: "2024-02-20" },
        { id: "cl_06", name: "Tilda Keramik", label: "tilda", email: "tilda@tilda-keramik.de", since: "2025-11-05" }
    ];
    const resources = [
        { id: "srv-2101", name: "holm-web", type: "server", clientLabel: "holm", createdAt: "2021-03-04", deletedAt: null },
        { id: "srv-2102", name: "holm-orders", type: "server", clientLabel: "holm", createdAt: "2023-08-19", deletedAt: null },
        { id: "srv-2107", name: "yoga-web", type: "server", clientLabel: "nordlicht", createdAt: "2022-09-16", deletedAt: null },
        { id: "srv-2110", name: "ebert-files", type: "server", clientLabel: "ebert", createdAt: "2020-01-12", deletedAt: null },
        { id: "srv-2111", name: "ebert-vpn", type: "server", clientLabel: "ebert", createdAt: "2020-04-02", deletedAt: null },
        { id: "srv-2113", name: "brandt-web", type: "server", clientLabel: "brandt", createdAt: "2023-05-03", deletedAt: "2026-10-14" },
        { id: "srv-2115", name: "ruder-web", type: "server", clientLabel: "ruderverein", createdAt: "2024-02-21", deletedAt: null },
        { id: "srv-2118", name: "tilda-shop", type: "server", clientLabel: "tilda", createdAt: "2025-11-06", deletedAt: null },
        { id: "srv-2119", name: "tilda-shop-test", type: "server", clientLabel: "tilda", createdAt: "2026-08-30", deletedAt: "2026-11-12" },
        { id: "srv-2120", name: "monitoring", type: "server", clientLabel: null, createdAt: "2020-01-12", deletedAt: null },
        { id: "srv-2121", name: "backup-host", type: "server", clientLabel: null, createdAt: "2020-02-01", deletedAt: null },
        { id: "vol-881", name: "ebert-archive", type: "volume", clientLabel: "ebert", createdAt: "2021-06-11", deletedAt: null },
        { id: "vol-882", name: "tilda-media", type: "volume", clientLabel: "tilda", createdAt: "2025-11-06", deletedAt: null },
        { id: "vol-883", name: "backup-store", type: "volume", clientLabel: null, createdAt: "2020-02-01", deletedAt: null }
    ];
    const lines = [
        ["srv-2101", "Server CX32, 720 h", 11.9],
        ["srv-2101", "Snapshots, 153 GB", 1.84],
        ["srv-2102", "Server CX42, 720 h", 17.49],
        ["srv-2107", "Server CX22, 720 h", 5.83],
        ["srv-2110", "Server CX52, 720 h", 24.9],
        ["srv-2110", "Credit for the outage on 9 November", -3.1],
        ["srv-2111", "Server CX22, 720 h", 5.83],
        ["srv-2115", "Server CX22, 720 h", 5.83],
        ["srv-2118", "Server CX42, 720 h", 17.49],
        ["srv-2118", "Extra traffic, 2 TB", 2.38],
        ["srv-2119", "Server CX22, 271 h", 2.19],
        ["srv-2120", "Server CX22, 720 h", 5.83],
        ["srv-2121", "Server CX32, 720 h", 11.9],
        ["vol-881", "Volume, 500 GB", 26],
        ["vol-882", "Volume, 100 GB", 5.2],
        ["vol-883", "Volume, 1000 GB", 52],
        [null, "Support plan", 9]
    ];
    const octoberLines = [
        ["srv-2101", "Server CX32, 744 h", 11.9],
        ["srv-2102", "Server CX42, 744 h", 17.49],
        ["srv-2107", "Server CX22, 744 h", 5.83],
        ["srv-2110", "Server CX52, 744 h", 24.9],
        ["srv-2111", "Server CX22, 744 h", 5.83],
        ["srv-2113", "Server CX22, 322 h", 2.6],
        ["srv-2115", "Server CX22, 744 h", 5.83],
        ["srv-2118", "Server CX42, 744 h", 17.49],
        ["srv-2119", "Server CX22, 744 h", 5.83],
        ["srv-2120", "Server CX22, 744 h", 5.83],
        ["srv-2121", "Server CX32, 744 h", 11.9],
        ["vol-881", "Volume, 500 GB", 26],
        ["vol-882", "Volume, 100 GB", 5.2],
        ["vol-883", "Volume, 1000 GB", 52],
        [null, "Support plan", 9]
    ];
    const makeInvoice = (number, month, issuedOn, rows) => {
        let cents = 0;
        rows.forEach((r) => { cents += Math.round(r[2] * 100); });
        return {
            number: number,
            month: month,
            issuedOn: issuedOn,
            currency: "EUR",
            netTotal: cents / 100,
            lines: rows.map((r, i) => ({ position: i + 1, resourceId: r[0], description: r[1], netAmount: r[2] }))
        };
    };
    const invoices = [
        makeInvoice("R-2026-108834", "2026-10", "2026-11-02", octoberLines),
        makeInvoice("R-2026-121907", "2026-11", "2026-12-02", lines)
    ];
    return {
        getProviderInvoice({ month }) {
            const invoice = invoices.find((i) => i.month === month);
            if (!invoice) throw new Error("There is no invoice for " + month);
            return invoice;
        },
        listResources({ includeDeleted = false }) {
            return { resources: resources.filter((r) => includeDeleted || r.deletedAt === null) };
        },
        listClients() {
            return { clients: clients };
        }
    };
}
