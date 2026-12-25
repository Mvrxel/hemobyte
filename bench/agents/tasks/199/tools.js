(now) => {
    const companies = [
        { code: "AT10", name: "Velmora Austria GmbH", country: "AT", currency: "EUR" },
        { code: "CZ10", name: "Velmora Czech s.r.o.", country: "CZ", currency: "CZK" },
        { code: "DE10", name: "Velmora Deutschland GmbH", country: "DE", currency: "EUR" },
        { code: "HU10", name: "Velmora Hungary Kft.", country: "HU", currency: "HUF" },
        { code: "IT10", name: "Velmora Italia S.r.l.", country: "IT", currency: "EUR" },
        { code: "NL10", name: "Velmora Holding B.V.", country: "NL", currency: "EUR" },
        { code: "RO10", name: "Velmora Romania SRL", country: "RO", currency: "RON" },
        { code: "SK10", name: "Velmora Slovakia s.r.o.", country: "SK", currency: "EUR" },
    ];
    const users = [
        ["u_301", "Katarina Horváthová", "Accountant"], ["u_302", "Pavel Dvořák", "Accountant"], ["u_303", "Anneliese Gruber", "Senior Accountant"],
        ["u_304", "Matteo Ferraro", "Accountant"], ["u_305", "Ioana Dumitrescu", "Accountant"], ["u_306", "Zsófia Kelemen", "Senior Accountant"],
        ["u_307", "Bram van der Velde", "Group Controller"], ["u_308", "Tobias Krämer", "Senior Accountant"], ["u_309", "Lucie Benešová", "Payroll Specialist"],
        ["u_310", "Marek Kováč", "Payroll Specialist"], ["u_311", "Elena Rusu", "Tax Accountant"], ["u_312", "Giulia Conti", "Finance Lead"],
        ["u_313", "Stefan Wolff", "Finance Lead"],
    ].map(u => ({
        id: u[0], name: u[1], title: u[2],
        email: u[1].toLowerCase().replace(/á/g, "a").replace(/ř/g, "r").replace(/ó/g, "o").replace(/š/g, "s").replace(/ä/g, "a").replace(/č/g, "c").replace(/ /g, ".") + "@velmora.example",
    }));
    const template = [
        ["Bank reconciliation", "2026-12-01", "2026-11-02"],
        ["Cut-off of supplier invoices", "2026-12-01", "2026-11-02"],
        ["Goods received accruals", "2026-12-02", "2026-11-03"],
        ["Payroll journal", "2026-12-02", "2026-11-03"],
        ["Depreciation run", "2026-12-02", "2026-11-03"],
        ["Intercompany balances agreed", "2026-12-03", "2026-11-04"],
        ["Inventory valuation", "2026-12-03", "2026-11-04"],
        ["Revenue accruals", "2026-12-03", "2026-11-04"],
        ["VAT reconciliation", "2026-12-04", "2026-11-05"],
        ["Balance sheet review", "2026-12-07", "2026-11-06"],
        ["Group reporting package", "2026-12-08", "2026-11-09"],
        ["Sign-off by finance lead", "2026-12-08", "2026-11-09"],
    ];
    // One letter per task: D done, R in review, P in progress, N not started, - not applicable.
    const states = {
        AT10: "DDDDDDDDPNNN",
        CZ10: "DDDDDRDDDPNN",
        DE10: "DDDDDDDDDRPN",
        HU10: "DPDDDRNPNNNN",
        IT10: "DDPDDPDNNNNN",
        NL10: "DD-D-D-DDDPN",
        RO10: "DDRDDDPDNNNN",
        SK10: "DDDDDDDD-PNN",
    };
    // Owner per task: accountant, accountant, accountant, payroll, accountant, controller or accountant, accountant, accountant, tax, lead, lead, lead.
    const owners = {
        AT10: ["u_303", "u_303", "u_303", "u_309", "u_303", "u_303", "u_303", "u_303", "u_311", "u_313", "u_313", "u_313"],
        CZ10: ["u_302", "u_302", "u_302", "u_309", "u_302", "u_302", "u_302", "u_302", "u_311", "u_313", "u_313", "u_313"],
        DE10: ["u_308", "u_308", "u_308", "u_309", "u_308", "u_308", "u_308", "u_308", "u_311", "u_313", "u_313", "u_313"],
        HU10: ["u_306", "u_306", "u_306", "u_310", "u_306", "u_306", null, "u_306", "u_311", "u_313", "u_313", "u_313"],
        IT10: ["u_304", "u_304", "u_304", "u_310", "u_304", "u_304", "u_304", "u_312", "u_311", "u_312", "u_312", "u_312"],
        NL10: ["u_307", "u_307", null, "u_309", null, "u_307", null, "u_307", "u_311", "u_307", "u_307", "u_307"],
        RO10: ["u_305", "u_305", "u_305", "u_310", "u_305", "u_305", "u_305", "u_305", "u_311", "u_312", "u_312", "u_312"],
        SK10: ["u_301", "u_301", "u_301", "u_310", "u_301", "u_301", "u_301", "u_301", "u_311", "u_313", "u_313", "u_313"],
    };
    const words = { D: "done", R: "in_review", P: "in_progress", N: "not_started", "-": "not_applicable" };

    const tasks = [];
    ["2026-10", "2026-11"].forEach((period, p) => {
        template.forEach((t, i) => {
            companies.forEach((c, n) => {
                const letter = states[c.code].charAt(i);
                const status = p === 0 && letter !== "-" ? "done" : words[letter];
                const dueOn = p === 0 ? t[2] : t[1];
                tasks.push({
                    id: "ct_" + (p === 0 ? 7100 : 7300) + "_" + (i * 8 + n + 1),
                    period, companyCode: c.code, title: t[0], ownerId: owners[c.code][i], dueOn, status,
                    completedOn: status !== "done" ? null : p === 1 && dueOn > "2026-12-04" ? "2026-12-04" : dueOn,
                });
            });
        });
    });
    const channels = [
        { id: "ch_11", name: "general-finance", archived: false, memberCount: 64 },
        { id: "ch_14", name: "month-end-2025", archived: true, memberCount: 31 },
        { id: "ch_19", name: "month-end", archived: false, memberCount: 27 },
        { id: "ch_22", name: "payroll-questions", archived: false, memberCount: 18 },
        { id: "ch_25", name: "audit-2026", archived: false, memberCount: 12 },
    ];
    const messages = [];

    return {
        listCompanies() {
            return { companies };
        },
        listCloseTasks({ period, companyCode, page = 1 }) {
            const found = tasks.filter(t => t.period === period && (!companyCode || t.companyCode === companyCode));
            return { tasks: found.slice((page - 1) * 40, page * 40), nextPage: page * 40 < found.length ? page + 1 : null };
        },
        getUsers({ ids }) {
            if (ids.length > 10) throw new Error("At most 10 ids per call");
            return {
                users: ids.map(id => {
                    const user = users.find(u => u.id === id);
                    if (!user) throw new Error("User not found: " + id);
                    return user;
                }),
            };
        },
        listChannels({ includeArchived = false } = {}) {
            return { channels: channels.filter(c => includeArchived || !c.archived) };
        },
        postMessage({ channelId, text }) {
            const channel = channels.find(c => c.id === channelId);
            if (!channel) throw new Error("Channel not found: " + channelId);
            if (channel.archived) throw new Error("Channel is archived: " + channel.name);
            if (!text || !text.trim()) throw new Error("Message text is empty");
            messages.push({ channelId, text });
            return { messageId: "msg_" + (90410 + messages.length), channelId };
        },
    };
}
