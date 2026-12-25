(now) => {
    const two = (n) => (n < 10 ? "0" + n : "" + n);
    const clock = (s) => two(Math.floor(s / 3600)) + ":" + two(Math.floor(s / 60) % 60) + ":" + two(s % 60);

    // address, number of tries, first second of the day, seconds between tries, user names, names that exist on the server
    const attack = [
        ["203.0.113.45", 64, 7807, 11, ["root", "admin", "test", "user"]],
        ["203.0.113.150", 17, 23411, 33, ["admin", "pi"]],
        ["198.51.100.14", 3, 32118, 9, ["lena"]],
        ["198.51.100.77", 38, 42150, 47, ["root"]],
        ["192.0.2.88", 5, 55260, 21, ["root"]],
        ["192.0.2.201", 23, 68712, 95, ["ubuntu", "postgres", "git", "deploy", "oracle"]]
    ];
    const quietDay = (d) => [
        ["192.0.2." + (19 + d * 4), 2 + (d * 3) % 7, 9020 + d * 1311, 40, ["root", "admin"]],
        ["198.51.100." + (203 - d * 5), 4 + (d * 5) % 9, 50333 + d * 977, 18, ["guest", "root"]]
    ];
    const known = ["root", "lena"];

    const makeText = (dayOfMonth, sources) => {
        const events = [];
        const add = (second, program, text) => { events.push({ second: second, order: events.length, program: program, text: text }); };
        sources.forEach((source, n) => {
            for (let i = 0; i < source[1]; i++) {
                const second = source[2] + i * source[3];
                const user = source[4][i % source[4].length];
                const port = 40112 + ((i * 613 + n * 97) % 21000);
                const program = "sshd[" + (12040 + n * 900 + i * 3) + "]";
                const exists = known.indexOf(user) !== -1;
                if (!exists) add(second - 2, program, "Invalid user " + user + " from " + source[0] + " port " + port);
                add(second, program, "Failed password for " + (exists ? "" : "invalid user ") + user + " from " + source[0] + " port " + port + " ssh2");
                if (i % 4 === 3) add(second + 1, program, "Connection closed by " + source[0] + " port " + port + " [preauth]");
            }
        });
        add(32151, "sshd[19877]", "Accepted password for lena from 198.51.100.14 port 52811 ssh2");
        add(63640, "sshd[20412]", "Accepted publickey for lena from 198.51.100.14 port 53390 ssh2");
        for (let hour = 0; hour < 24; hour++) {
            add(hour * 3600 + 1020, "CRON[" + (9001 + hour * 41) + "]", "pam_unix(cron:session): session opened for user root by (uid=0)");
        }
        events.sort((a, b) => a.second - b.second || a.order - b.order);
        const day = dayOfMonth < 10 ? " " + dayOfMonth : "" + dayOfMonth;
        return events.map((e) => "Nov " + day + " " + clock(e.second) + " studio " + e.program + ": " + e.text);
    };

    const logs = [];
    for (let d = 3; d <= 15; d++) {
        logs.push({ day: "2026-11-" + two(d), lines: makeText(d, d === 15 ? attack : quietDay(d)) });
    }

    return {
        listLogDays() {
            return { server: "studio", days: logs.map((l) => ({ day: l.day, lineCount: l.lines.length })) };
        },
        readLoginLog({ day }) {
            const log = logs.find((l) => l.day === day);
            if (!log) throw new Error("There is no login log for " + day);
            return { server: "studio", day: day, text: log.lines.join("\n") + "\n" };
        }
    };
}
