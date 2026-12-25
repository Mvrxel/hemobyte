(now) => {
    // receivedAt, server, job, status, start, end, duration, size, details
    const reports = [
        ["2026-06-07T21:14:20Z", "RGH-SQL02", "Nightly - Pharmacy", "Success", "07/06/2026 21:00:06", "07/06/2026 22:13:58", "01:13:52", "184.9 GB", null],
        ["2026-06-07T22:39:02Z", "RGH-SQL01", "Nightly - Theatre scheduling", "Success", "07/06/2026 21:00:05", "07/06/2026 23:38:40", "02:38:35", "409.7 GB", null],
        ["2026-06-07T22:40:51Z", "rgh-lin05", "Nightly - Linux small", "Success", "07/06/2026 23:00:02", "07/06/2026 23:40:30", "00:40:28", "96.8 GB", null],
        ["2026-06-07T22:52:12Z", "RGH-APP03", "Nightly - Rota app", "Success", "07/06/2026 23:30:00", "07/06/2026 23:51:50", "00:21:50", "64.7 GB", null],
        ["2026-06-07T22:54:18Z", "RGH-WEB01", "Nightly - Public website", "Success", "07/06/2026 23:45:04", "07/06/2026 23:53:55", "00:08:51", "850 MB", null],
        ["2026-06-07T23:52:33Z", "rgh-lin07", "Nightly - Linux lab", "Warning", "07/06/2026 23:00:02", "08/06/2026 00:52:11", "01:52:09", "402.5 GB", "Target nas-backup02 has less than 5% space left"],
        ["2026-06-07T23:57:40Z", "rgh-lin04", "Nightly - Linux integration", "Success", "07/06/2026 23:00:02", "08/06/2026 00:57:15", "01:57:13", "310.2 GB", null],
        ["2026-06-08T00:07:29Z", "RGH-FILE02", "Nightly - Shares corporate", "Success", "07/06/2026 22:00:04", "08/06/2026 01:07:02", "03:06:58", "1.08 TB", null],
        ["2026-06-08T00:33:55Z", "RGH-EXCH01", "Nightly - Mail", "Success", "07/06/2026 23:00:01", "08/06/2026 01:33:30", "02:33:29", "736.1 GB", null],
        ["2026-06-08T01:28:16Z", "RGH-FILE01", "Nightly - Shares clinical", "Success", "07/06/2026 22:00:03", "08/06/2026 02:27:52", "04:27:49", "1.91 TB", null],
        ["2026-06-08T02:11:08Z", "RGH-PACS02", "Nightly - PACS cache", "Success", "07/06/2026 20:30:02", "08/06/2026 03:10:44", "06:40:42", "2.6 TB", null],
        ["2026-06-08T03:47:31Z", "RGH-PACS01", "Nightly - PACS archive", "Success", "07/06/2026 20:30:02", "08/06/2026 04:47:05", "08:17:03", "4.33 TB", null],

        ["2026-06-08T19:41:32Z", "RGH-PACS02", "Nightly - PACS cache", "Failed", "08/06/2026 20:30:02", "08/06/2026 20:41:10", "00:11:08", "0 GB", "Could not connect to RGH-PACS02: the network path was not found"],
        ["2026-06-08T21:17:45Z", "RGH-SQL02", "Nightly - Pharmacy", "Success", "08/06/2026 21:00:07", "08/06/2026 22:17:19", "01:17:12", "186.2 GB", null],
        ["2026-06-08T22:06:40Z", "rgh-lin07", "Nightly - Linux lab", "Failed", "08/06/2026 23:00:02", "08/06/2026 23:06:19", "00:06:17", "23.1 GB", "No space left on target nas-backup02"],
        ["2026-06-08T22:41:30Z", "rgh-lin05", "Nightly - Linux small", "Success", "08/06/2026 23:00:02", "08/06/2026 23:41:09", "00:41:07", "97.3 GB", null],
        ["2026-06-08T22:42:10Z", "RGH-SQL01", "Nightly - Theatre scheduling", "Success", "08/06/2026 21:00:05", "08/06/2026 23:41:51", "02:41:46", "412.6 GB", null],
        ["2026-06-08T22:53:05Z", "RGH-APP03", "Nightly - Rota app", "Success", "08/06/2026 23:30:00", "08/06/2026 23:52:48", "00:22:48", "64.9 GB", null],
        ["2026-06-08T22:54:31Z", "RGH-WEB01", "Nightly - Public website", "Success", "08/06/2026 23:45:04", "08/06/2026 23:54:09", "00:09:05", "850 MB", null],
        ["2026-06-08T23:58:50Z", "rgh-lin04", "Nightly - Linux integration", "Success", "08/06/2026 23:00:02", "09/06/2026 00:58:24", "01:58:22", "311.8 GB", null],
        ["2026-06-09T00:09:44Z", "RGH-FILE02", "Nightly - Shares corporate", "Success", "08/06/2026 22:00:04", "09/06/2026 01:09:20", "03:09:16", "1.08 TB", null],
        ["2026-06-09T00:36:37Z", "RGH-EXCH01", "Nightly - Mail", "Success", "08/06/2026 23:00:01", "09/06/2026 01:36:14", "02:36:13", "738.4 GB", null],
        ["2026-06-09T01:35:06Z", "RGH-FILE01", "Nightly - Shares clinical", "Warning", "08/06/2026 22:00:03", "09/06/2026 02:34:41", "04:34:38", "1.92 TB", "14 files were skipped because they were in use (D:\\Shares\\Radiology\\Rota)"],
        ["2026-06-09T03:52:49Z", "RGH-PACS01", "Nightly - PACS archive", "Success", "08/06/2026 20:30:02", "09/06/2026 04:52:23", "08:22:21", "4.35 TB", null],
    ];

    // receivedAt, from, subject, body, hasAttachments
    const others = [
        ["2026-06-08T06:02:11Z", "licences@rgh.example", "Weekly licence report", "Good morning,\n\nplease find the licence report for week 23 attached.\n\nLicence Management", true],
        ["2026-06-08T08:47:39Z", "karen.whitlock@rgh.example", "Re: rgh-lin07 disk space", "Hi all,\n\nthe extra shelf for nas-backup02 is on order, delivery is planned for Friday. Until then please watch the space.\n\nKaren", false],
        ["2026-06-08T13:20:05Z", "changes@rgh.example", "Reminder: CHG-20931 network switch replacement, plant room B, tonight 20:00", "Change:   CHG-20931\nStatus:   Approved\nStart:    08/06/2026 20:00\nEnd:      08/06/2026 23:00\nContact:  Network team, ext. 4410", false],
        ["2026-06-08T21:36:14Z", "monitoring@rgh.example", "WARNING: CPU load high on RGH-SQL01", "Server:   RGH-SQL01\nStatus:   Warning\nCheck:    CPU load 91% for 15 minutes", false],
        ["2026-06-08T21:51:14Z", "monitoring@rgh.example", "RECOVERED: CPU load on RGH-SQL01", "Server:   RGH-SQL01\nStatus:   OK\nCheck:    CPU load 48%", false],
        ["2026-06-09T05:30:00Z", "monitoring@rgh.example", "Daily summary: 3 warnings, 0 critical", "Hosts checked: 214\nWarnings: 3\nCritical: 0", true],
    ];

    const line = (name, value) => (name + ":                ").slice(0, 16) + value;

    const messages = [];
    reports.forEach(([receivedAt, server, job, status, start, end, duration, size, details]) => {
        const lines = [
            "BackupCentral job report",
            "",
            line("Job", job),
            line("Server", server),
            line("Status", status),
            line("Start time", start),
            line("End time", end),
            line("Duration", duration),
            line("Backup size", size),
        ];
        if (details) lines.push(line("Details", details));
        lines.push("", "This message was sent automatically. Please do not reply.");
        messages.push({
            from: "backupcentral@rgh.example",
            subject: "[BackupCentral] " + status + ": " + job + " (" + server + ")",
            receivedAt,
            hasAttachments: false,
            body: lines.join("\n"),
        });
    });
    others.forEach(([receivedAt, from, subject, body, hasAttachments]) => {
        messages.push({ from, subject, receivedAt, hasAttachments, body });
    });
    messages.sort((a, b) => (a.receivedAt < b.receivedAt ? -1 : 1));
    messages.forEach((m, i) => { m.id = "msg-" + (60418 + i * 3); });
    messages.reverse();

    return {
        searchMessages({ mailbox, query, receivedAfter, receivedBefore, pageToken }) {
            if (mailbox !== "ops-reports") throw new Error("Mailbox not found: " + mailbox);
            const text = (query || "").toLowerCase();
            const found = messages.filter(m =>
                (m.from + " " + m.subject).toLowerCase().indexOf(text) >= 0 &&
                (!receivedAfter || m.receivedAt > receivedAfter) &&
                (!receivedBefore || m.receivedAt < receivedBefore));
            const start = pageToken ? Number(pageToken.slice(1)) : 0;
            return {
                messages: found.slice(start, start + 25).map(m => ({
                    id: m.id,
                    from: m.from,
                    subject: m.subject,
                    receivedAt: m.receivedAt,
                    isRead: m.receivedAt < "2026-06-08T12:00:00Z",
                    hasAttachments: m.hasAttachments,
                })),
                nextPageToken: start + 25 < found.length ? "p" + (start + 25) : null,
            };
        },
        getMessage({ id }) {
            const m = messages.filter(x => x.id === id)[0];
            if (!m) throw new Error("Message not found: " + id);
            return {
                id: m.id,
                from: m.from,
                to: ["ops-reports@rgh.example"],
                subject: m.subject,
                receivedAt: m.receivedAt,
                isRead: m.receivedAt < "2026-06-08T12:00:00Z",
                hasAttachments: m.hasAttachments,
                body: m.body,
            };
        },
    };
}
