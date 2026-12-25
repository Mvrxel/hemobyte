(now) => {
    const teams = [
        { id: "team-10", name: "Databases", leadName: "Ingrid Solberg", leadEmail: "i.solberg@northfield.example", phone: "5110" },
        { id: "team-20", name: "Identity & Access", leadName: "Marcus Adeyemi", leadEmail: "m.adeyemi@northfield.example", phone: "5124" },
        { id: "team-30", name: "Student Systems", leadName: "Fiona Gallagher", leadEmail: "f.gallagher@northfield.example", phone: "5131" },
        { id: "team-40", name: "Research Computing", leadName: "Wei Zhang", leadEmail: "w.zhang@northfield.example", phone: null },
        { id: "team-50", name: "Network Services", leadName: "Paul Hennessy", leadEmail: "p.hennessy@northfield.example", phone: "5150" },
        { id: "team-60", name: "Web & Portals", leadName: "Sofia Marchetti", leadEmail: "s.marchetti@northfield.example", phone: "5162" },
        { id: "team-70", name: "Workplace", leadName: "Tom Birch", leadEmail: "t.birch@northfield.example", phone: "5170" },
    ];

    // host name, environment, lifecycle, team, name in monitoring, checks enabled
    const P = "production", S = "staging", T = "test";
    const live = "in_service", build = "in_build", gone = "decommissioned";
    const rows = [
        ["pgsql-fin01", P, live, 10, "pgsql-fin01", true],
        ["pgsql-fin02", P, live, 10, "pgsql-fin02.northfield.example", true],
        ["pgsql-fin03", P, live, 10, null],
        ["pgsql-test01", T, live, 10, null],
        ["mssql-hr01", P, live, 10, "MSSQL-HR01", true],
        ["mssql-hr02", P, live, 10, "MSSQL-HR02", true],
        ["ora-cat01", P, live, 10, "ora-cat01.northfield.example", true],
        ["ora-cat02", S, live, 10, "ora-cat02", true],
        ["redis-sess01", P, live, 10, "redis-sess01", true],
        ["redis-sess02", P, live, 10, "redis-sess02", true],
        ["ldap01", P, live, 20, "ldap01", true],
        ["ldap02", P, live, 20, "ldap02.northfield.example", true],
        ["ldap03", P, live, 20, "ldap03", true],
        ["ldap04", P, live, 20, null],
        ["idm-sync01", P, live, 20, "idm-sync01.northfield.example", true],
        ["idm-sync02", P, live, 20, null],
        ["sso-web01", P, live, 20, "sso-web01", true],
        ["sso-web02", P, live, 20, "sso-web02", true],
        ["sso-test01", T, live, 20, null],
        ["radius01", P, live, 20, "RADIUS01", true],
        ["radius02", P, gone, 20, "RADIUS02", false],
        ["student-app01", P, live, 30, "student-app01", true],
        ["student-app02", P, live, 30, "student-app02", true],
        ["student-app03", S, live, 30, "student-app03", false],
        ["moodle-web01", P, live, 30, "moodle-web01.northfield.example", true],
        ["moodle-web02", P, live, 30, "moodle-web02.northfield.example", true],
        ["moodle-web03", P, live, 30, "moodle-web03.northfield.example", true],
        ["moodle-web04", P, live, 30, "moodle-web04.northfield.example", true],
        ["moodle-web05", P, live, 30, null],
        ["moodle-web06", P, live, 30, null],
        ["moodle-db01", P, live, 30, "moodle-db01.northfield.example", true],
        ["exam-app01", P, live, 30, "exam-app01", true],
        ["exam-app02", P, live, 30, "exam-app02", false],
        ["exam-test01", T, live, 30, null],
        ["timetable01", P, live, 30, "timetable01", true],
        ["hpc-login01", P, live, 40, "hpc-login01", true],
        ["hpc-login02", P, live, 40, "hpc-login02", true],
        ["hpc-login03", P, live, 40, null],
        ["hpc-sched01", P, live, 40, "hpc-sched01", true],
        ["gpu-node01", P, live, 40, "gpu-node01", true],
        ["gpu-node02", P, live, 40, "gpu-node02", true],
        ["gpu-node03", P, live, 40, "gpu-node03", true],
        ["gpu-node04", P, live, 40, "gpu-node04", true],
        ["gpu-node05", P, live, 40, "gpu-node05", true],
        ["gpu-node06", P, live, 40, "gpu-node06", true],
        ["gpu-node07", P, live, 40, "gpu-node07", true],
        ["gpu-node08", P, live, 40, "gpu-node08", true],
        ["gpu-node09", P, live, 40, "gpu-node09.northfield.example", true],
        ["gpu-node10", P, live, 40, "gpu-node10.northfield.example", true],
        ["gpu-node11", P, live, 40, "gpu-node11.northfield.example", false],
        ["gpu-node12", P, live, 40, null],
        ["data-xfer01", P, live, 40, "data-xfer01.northfield.example", true],
        ["data-xfer02", P, build, 40, null],
        ["proxy-ext01", P, live, 50, "proxy-ext01", true],
        ["proxy-ext02", P, live, 50, "proxy-ext02", true],
        ["proxy-int01", P, live, 50, "proxy-int01", true],
        ["proxy-int02", P, live, 50, null],
        ["dns01", P, live, 50, "DNS01.northfield.example", true],
        ["dns02", P, live, 50, "DNS02.northfield.example", true],
        ["dhcp01", P, live, 50, "dhcp01", true],
        ["vpn-gw01", P, live, 50, "vpn-gw01", true],
        ["vpn-gw-old", P, gone, 50, null],
        ["cms-web01", P, live, 60, "cms-web01.northfield.example", true],
        ["cms-web02", P, live, 60, "cms-web02.northfield.example", true],
        ["cms-media01", P, live, 60, "cms-media01.northfield.example", true],
        ["cms-staging01", S, live, 60, null],
        ["portal01", P, live, 60, "portal01", true],
        ["portal02", P, live, 60, "portal02", true],
        ["print01", P, live, 70, "print01", true],
        ["print02", P, live, 70, "print02", true],
        ["kiosk-print01", P, live, null, null],
        ["deploy01", P, live, 70, "DEPLOY01", true],
        ["wsus01", P, gone, 70, "WSUS01", false],
    ];

    const systems = ["Ubuntu 24.04", "Red Hat Enterprise Linux 9", "Windows Server 2022", "Debian 12"];
    const servers = rows.map(([hostname, environment, lifecycle, team], i) => ({
        assetId: "AST-" + (7001 + i * 4),
        hostname,
        environment,
        lifecycle,
        operatingSystem: /^(mssql|radius|print|kiosk|deploy|wsus)/.test(hostname) ? systems[2] : systems[[0, 1, 3][(team || 0) / 10 % 3]],
        location: i % 3 === 2 ? "Data centre East" : "Data centre Main",
        teamId: team ? "team-" + team : null,
        commissionedOn: lifecycle === "in_build" ? null : (2019 + i % 7) + "-0" + (1 + i % 9) + "-1" + (i % 10),
    }));

    const hosts = [
        { name: "core-sw01", group: "network", checksEnabled: true, state: "ok" },
        { name: "core-sw02", group: "network", checksEnabled: true, state: "ok" },
        { name: "wlan-ctrl01", group: "network", checksEnabled: true, state: "warning" },
        { name: "ups-main-a", group: "facilities", checksEnabled: true, state: "ok" },
        { name: "ups-east-a", group: "facilities", checksEnabled: false, state: null },
    ];
    rows.forEach(([hostname, environment, lifecycle, team, name, checksEnabled], i) => {
        if (name) hosts.push({ name, group: "servers", checksEnabled, state: !checksEnabled ? null : i % 13 === 5 ? "warning" : "ok" });
    });
    hosts.sort((a, b) => (a.name.toLowerCase() < b.name.toLowerCase() ? -1 : 1));
    hosts.forEach((h, i) => { h.hostId = "h" + (1200 + i * 7); });

    const channels = ["#infra-ops", "#it-general", "#service-desk"];
    let posted = 0;

    const pageOf = (list, page) => ({
        part: list.slice((page - 1) * 50, page * 50),
        nextPage: page * 50 < list.length ? page + 1 : null,
    });

    return {
        listInventoryServers({ environment, page = 1 }) {
            const found = servers.filter(s => !environment || s.environment === environment);
            const { part, nextPage } = pageOf(found, page);
            return { servers: part, nextPage, total: found.length };
        },
        listMonitoredHosts({ page = 1 }) {
            const { part, nextPage } = pageOf(hosts, page);
            return { hosts: part, nextPage, total: hosts.length };
        },
        listTeams() {
            return { teams };
        },
        postMessage({ channel, text }) {
            if (channels.indexOf(channel) < 0) throw new Error("Channel not found: " + channel);
            if (!text) throw new Error("The message is empty");
            posted += 1;
            return { messageId: "m-" + (88210 + posted), channel };
        },
    };
}
