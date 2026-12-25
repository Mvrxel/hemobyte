(now) => {
    const two = (n) => (n < 10 ? "0" + n : "" + n);
    const monthLengths = [31, 28, 31, 30, 31, 30, 31];
    // Day 1 is 1 January 2026
    const isoDay = (day) => {
        let month = 0;
        let rest = day;
        while (rest > monthLengths[month]) {
            rest -= monthLengths[month];
            month += 1;
        }
        return "2026-" + two(month + 1) + "-" + two(rest);
    };

    const servers = [
        { id: "srv-301", name: "shop-web", region: "Falkenstein", diskGb: 80, status: "running" },
        { id: "srv-302", name: "shop-db", region: "Falkenstein", diskGb: 160, status: "running" },
        { id: "srv-305", name: "mail", region: "Falkenstein", diskGb: 80, status: "running" },
        { id: "srv-309", name: "staging", region: "Helsinki", diskGb: 40, status: "off" },
        { id: "srv-312", name: "warehouse", region: "Helsinki", diskGb: 80, status: "running" },
        { id: "srv-314", name: "newsletter", region: "Helsinki", diskGb: 40, status: "running" }
    ];
    // number of snapshots, days between them, size of the oldest in GB, growth per snapshot in GB
    const plans = [
        [14, 3, 21.4, 0.3],
        [15, 2, 58.2, 0.9],
        [10, 7, 33.7, 0.6],
        [2, 41, 9.8, 1.5],
        [9, 7, 26.1, 0.4],
        [6, 14, 7.3, 0.2]
    ];
    // server and age (0 is the newest snapshot of that server)
    const protectedOnes = {
        "srv-301/1": "Before the new checkout",
        "srv-301/9": "Before the move to the new theme",
        "srv-302/12": "Stocktaking",
        "srv-305/6": null,
        "srv-312/8": "First working setup"
    };

    let snapshots = [];
    servers.forEach((server, s) => {
        const plan = plans[s];
        for (let age = 0; age < plan[0]; age++) {
            const key = server.id + "/" + age;
            const isProtected = protectedOnes[key] !== undefined;
            snapshots.push({
                id: "",
                serverId: server.id,
                createdAt: isoDay(186 - s % 3 - age * plan[1]) + "T0" + (1 + s) + ":" + (10 + age) + ":00Z",
                sizeGb: Math.round((plan[2] + (plan[0] - 1 - age) * plan[3]) * 10) / 10,
                description: isProtected ? protectedOnes[key] : "Automatic",
                protected: isProtected
            });
        }
    });
    snapshots.sort((a, b) => (a.createdAt < b.createdAt ? 1 : a.createdAt > b.createdAt ? -1 : 0));
    snapshots.forEach((snapshot, i) => { snapshot.id = "snap-" + (7900 - i * 3); });

    const busyOnce = {};
    snapshots.forEach((snapshot, i) => { if (i % 6 === 4) busyOnce[snapshot.id] = true; });

    return {
        listServers() {
            return { servers: servers };
        },
        listSnapshots({ serverId, page = 1 }) {
            const found = snapshots.filter((s) => !serverId || s.serverId === serverId);
            return {
                snapshots: found.slice((page - 1) * 25, page * 25).map((s) => ({ ...s })),
                total: found.length,
                nextPage: page * 25 < found.length ? page + 1 : null
            };
        },
        deleteSnapshot({ snapshotId }) {
            const snapshot = snapshots.find((s) => s.id === snapshotId);
            if (!snapshot) throw new Error("not_found: there is no snapshot " + snapshotId);
            if (snapshot.protected) throw new Error("protected: snapshot " + snapshotId + " is protected");
            if (busyOnce[snapshotId]) {
                busyOnce[snapshotId] = false;
                throw new Error("busy: the storage is busy, please try again");
            }
            snapshots = snapshots.filter((s) => s.id !== snapshotId);
            return { id: snapshotId, deleted: true };
        }
    };
}
