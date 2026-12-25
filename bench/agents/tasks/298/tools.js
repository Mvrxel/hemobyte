(now) => {
    const web02 = [
        "# Intranet configuration",
        "# Changes only with a ticket! Contact: web team, ext. 2290",
        "",
        "# --- Server ---",
        "server.host-name = web-02",
        "server.ip-address = 10.20.4.12",
        "server.port = 8080",
        "server.worker-count = 24",
        "server.request-timeout-seconds = 300",
        "server.keep-alive-seconds = 15",
        "",
        "# --- Database ---",
        "database.url = postgresql://intra-db01:5432/intranet?sslmode=require&connect_timeout=10",
        "database.user = intranet",
        "database.password = ********",
        "database.pool-size = 30",
        "",
        "# --- Uploads ---",
        "# raised for the video team, INC-20417",
        "upload.max-file-size = 500MB",
        "upload.max-request-size = 520MB",
        "upload.temp-directory = /data/intranet/tmp",
        "upload.allowed-types = pdf,docx,xlsx,pptx,jpg,png,mp4",
        "upload.virus-scan = on",
        "upload.virus-scan-timeout-seconds = 180",
        "",
        "# --- Search ---",
        "search.url = http://intra-search01:9200",
        "search.index = intranet-pages",
        "search.results-per-page = 20",
        "",
        "# --- Mail ---",
        "mail.host = smtp.ministry.example",
        "mail.port = 25",
        "mail.sender = intranet@ministry.example",
        "",
        "# --- Login ---",
        "login.method = kerberos",
        "login.session-minutes = 480",
        "",
        "# --- Cache and log ---",
        "cache.max-entries = 50000",
        "cache.minutes = 30",
        "log.level = warning",
        "log.directory = /var/log/intranet",
        "",
    ].join("\n");

    const web03 = [
        "# Intranet configuration",
        "# Changes only with a ticket! Contact: web team, ext. 2290",
        "# web-03 set up again from the template on 17 January, dk",
        "",
        "# --- Server ---",
        "server.host-name=web-03",
        "server.ip-address=10.20.4.13",
        "server.port=8080",
        "server.worker-count=24",
        "server.keep-alive-seconds=15",
        "server.request-timeout-seconds=60",
        "",
        "# --- Database ---",
        "database.url=postgresql://intra-db01:5432/intranet?sslmode=require&connect_timeout=10",
        "database.user=intranet",
        "database.password=********",
        "database.pool-size=30",
        "",
        "# --- Login ---",
        "login.method=kerberos",
        "login.session-minutes=480",
        "",
        "# --- Mail ---",
        "mail.host=smtp.ministry.example",
        "mail.port=25",
        "mail.sender=intranet@ministry.example",
        "",
        "# --- Search ---",
        "search.url=http://intra-search01:9200",
        "search.index=intranet-pages",
        "search.results-per-page=20",
        "",
        "# --- Uploads ---",
        "upload.max-file-size=50MB",
        "upload.max-request-size=60MB",
        "upload.temp-directory=/tmp",
        "upload.allowed-types=pdf,docx,xlsx,pptx,jpg,png,mp4",
        "upload.virus-scan=on",
        "#upload.virus-scan-timeout-seconds=180",
        "",
        "# --- Cache and log ---",
        "cache.max-entries=50000",
        "cache.minutes=30",
        "log.level=warning",
        "log.directory=/var/log/intranet",
        "log.slow-requests=on",
        "",
    ].join("\n");

    const files = [
        { host: "web-02", path: "/etc/intranet/intranet.conf", content: web02, modifiedAt: "2025-10-06T11:42:18Z", modifiedBy: "s.okafor" },
        { host: "web-02", path: "/etc/intranet/menu.xml", content: "<menu>\n  <item name=\"News\" link=\"/news\"/>\n  <item name=\"Forms\" link=\"/forms\"/>\n  <item name=\"Canteen\" link=\"/canteen\"/>\n</menu>\n", modifiedAt: "2025-08-21T07:15:40Z", modifiedBy: "s.okafor" },
        { host: "web-03", path: "/etc/intranet/intranet.conf", content: web03, modifiedAt: "2026-01-17T13:28:55Z", modifiedBy: "d.kovac" },
        { host: "web-03", path: "/etc/intranet/menu.xml", content: "<menu>\n  <item name=\"News\" link=\"/news\"/>\n  <item name=\"Forms\" link=\"/forms\"/>\n  <item name=\"Canteen\" link=\"/canteen\"/>\n</menu>\n", modifiedAt: "2026-01-17T13:30:12Z", modifiedBy: "d.kovac" },
    ];

    const onHost = host => {
        const found = files.filter(f => f.host === host);
        if (!found.length) throw new Error("Unknown host: " + host);
        return found;
    };

    return {
        listFiles({ host, directory }) {
            const wanted = directory.replace(/\/+$/, "");
            const entries = onHost(host)
                .filter(f => f.path.slice(0, f.path.lastIndexOf("/")) === wanted)
                .map(f => ({ path: f.path, type: "file", sizeBytes: f.content.length, modifiedAt: f.modifiedAt, modifiedBy: f.modifiedBy }));
            if (!entries.length) throw new Error("No such directory: " + directory);
            return { entries };
        },
        readFile({ host, path }) {
            const file = onHost(host).filter(f => f.path === path)[0];
            if (!file) throw new Error("No such file: " + path);
            return { host, path, content: file.content, modifiedAt: file.modifiedAt, modifiedBy: file.modifiedBy };
        },
    };
}
