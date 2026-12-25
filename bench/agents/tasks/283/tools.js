(now) => {
    const two = (n) => (n < 10 ? "0" + n : "" + n);
    const servers = [
        { id: "gs-1", name: "Valheim Midgard", game: "Valheim", slots: 10, status: "online", monthlyCostEur: 9.5 },
        { id: "gs-2", name: "Minecraft Club World", game: "Minecraft", slots: 30, status: "online", monthlyCostEur: 14 },
        { id: "gs-3", name: "Factorio Megabase", game: "Factorio", slots: 12, status: "online", monthlyCostEur: 9.5 },
        { id: "gs-4", name: "Terraria Tuesday", game: "Terraria", slots: 8, status: "online", monthlyCostEur: 4.5 },
        { id: "gs-5", name: "CS2 Training", game: "Counter-Strike 2", slots: 12, status: "online", monthlyCostEur: 12 },
        { id: "gs-6", name: "Project Zomboid", game: "Project Zomboid", slots: 16, status: "online", monthlyCostEur: 9.5 },
        { id: "gs-7", name: "Satellite Factory", game: "Satisfactory", slots: 4, status: "online", monthlyCostEur: 12 }
    ];
    const names = [
        "Kabelsalat", "mira_k", "OldGreg72", "Tannenzapfen", "Bjarne", "lunaTick", "DerPaul", "Quietschi", "finn0815", "Nachteule",
        "Schraubär", "VeraCruz", "Mettigel", "tobi_w", "Waldkauz", "Pixelpia", "RoteZora", "Hannes", "Zwiebelritter"
    ];
    // One entry per session; popular servers come up more often
    const wheel = ["gs-2", "gs-3", "gs-2", "gs-5", "gs-1", "gs-2", "gs-3", "gs-5", "gs-2", "gs-3", "gs-1", "gs-5", "gs-2"];

    // Minutes since the start of 1 November 2026, UTC
    const iso = (minutes) => {
        const day = Math.floor(minutes / 1440);
        const rest = minutes - day * 1440;
        return "2026-11-" + two(day + 1) + "T" + two(Math.floor(rest / 60)) + ":" + two(rest % 60) + ":00Z";
    };

    const sessions = [];
    const add = (serverId, player, joinedAt, leftAt) => {
        sessions.push({ id: "", serverId: serverId, playerId: "pl-" + (100 + player), playerName: names[player], joinedAt: joinedAt, leftAt: leftAt });
    };
    add("gs-2", 3, "2026-10-29T17:02:00Z", "2026-10-29T19:10:00Z");
    add("gs-4", 8, "2026-10-30T18:20:00Z", "2026-10-30T20:41:00Z");
    add("gs-7", 11, "2026-10-30T19:00:00Z", "2026-10-30T22:15:00Z");
    for (let i = 0; i < 208; i++) {
        const day = Math.floor(i / 7);
        const start = day * 1440 + 930 + ((i * 53) % 290);
        const minutes = 18 + ((i * 59) % 137);
        const server = wheel[i % 13];
        let player = (i * 5) % 17;
        if (server === "gs-1") player = 9 + (i % 4);
        if (server === "gs-3") player = 8 + (i * 7) % 11;
        if (server === "gs-5") player = (i * 3) % 8;
        add(server, player, iso(start), iso(start + minutes));
    }
    // The two servers that few people use
    [[2, 14, 95], [2, 15, 88], [9, 14, 102], [16, 8, 47], [23, 14, 76]].forEach((x) => {
        add("gs-4", x[1], iso(x[0] * 1440 + 1090 + x[1]), iso(x[0] * 1440 + 1090 + x[1] + x[2]));
    });
    [[6, 11, 124], [13, 18, 61]].forEach((x) => {
        add("gs-7", x[1], iso(x[0] * 1440 + 1170), iso(x[0] * 1440 + 1170 + x[2]));
    });
    add("gs-3", 5, "2026-12-01T17:31:00Z", "2026-12-01T20:04:00Z");
    add("gs-4", 14, "2026-12-01T18:10:00Z", "2026-12-01T19:32:00Z");
    add("gs-2", 0, "2026-12-03T17:58:00Z", null);

    sessions.sort((a, b) => (a.joinedAt < b.joinedAt ? -1 : a.joinedAt > b.joinedAt ? 1 : 0));
    sessions.forEach((s, i) => { s.id = "ses-" + (41200 + i); });

    return {
        listGameServers() {
            return { servers: servers };
        },
        listSessions({ from, to, serverId, page = 1 }) {
            const found = sessions.filter((s) => {
                const day = s.joinedAt.slice(0, 10);
                return day >= from.slice(0, 10) && day <= to.slice(0, 10) && (!serverId || s.serverId === serverId);
            });
            return { sessions: found.slice((page - 1) * 50, page * 50), nextPage: page * 50 < found.length ? page + 1 : null };
        }
    };
}
