(now) => {
    const users = [
        { id: "u_1001", displayName: "Margot Ellery", email: "margot@ellerybanks.example", jobTitle: "Partner", status: "active", lastSignInAt: "2026-12-09T08:01:19Z" },
        { id: "u_1002", displayName: "Desmond Banks", email: "desmond@ellerybanks.example", jobTitle: "Partner", status: "active", lastSignInAt: "2026-12-07T08:35:05Z" },
        { id: "u_1005", displayName: "Aisha Rahman", email: "aisha@ellerybanks.example", jobTitle: "Senior accountant", status: "active", lastSignInAt: "2026-12-03T08:43:37Z" },
        { id: "u_1007", displayName: "Jonas Pfeiffer", email: "jonas@ellerybanks.example", jobTitle: "Accountant", status: "active", lastSignInAt: "2026-12-07T07:55:44Z" },
        { id: "u_1008", displayName: "Kirsty Dunne", email: "kirsty@ellerybanks.example", jobTitle: "Payroll", status: "active", lastSignInAt: "2026-12-10T08:14:26Z" },
        { id: "u_1010", displayName: "Tobias Lund", email: "tobias@ellerybanks.example", jobTitle: "Trainee", status: "active", lastSignInAt: "2026-12-04T08:56:44Z" },
        { id: "u_1011", displayName: "Front desk", email: "office@ellerybanks.example", jobTitle: null, status: "active", lastSignInAt: "2026-12-11T08:27:33Z" },
        { id: "u_1004", displayName: "Harriet Cole", email: "harriet@ellerybanks.example", jobTitle: "Accountant", status: "suspended", lastSignInAt: "2026-06-30T15:20:41Z" },
    ];
    const files = [
        ["Client contact list.xlsx", "Office"],
        ["Engagement letter - Holroyd Plumbing.docx", "Engagement letters"],
        ["Engagement letter - Sefton Bakery.docx", "Engagement letters"],
        ["Engagement letter - Calder Yoga.docx", "Engagement letters"],
        ["Fee schedule 2027.xlsx", "Office"],
        ["VAT return Q3 - Holroyd Plumbing.pdf", "Tax/2026"],
        ["VAT return Q3 - Sefton Bakery.pdf", "Tax/2026"],
        ["Accounts 2025 - Moorside Vets.xlsx", "Year end"],
        ["Accounts 2025 - Calder Yoga.xlsx", "Year end"],
        ["Payroll November.xlsx", "Payroll"],
        ["Confidentiality agreement.docx", "Templates"],
        ["Anti-money-laundering checklist.docx", "Templates"],
        ["Holiday planner.xlsx", "Office"],
        ["Letter to HMRC - Moorside Vets.docx", "Tax/2026"],
    ];
    const actions = ["view", "edit", "view", "download", "view", "edit", "view"];
    const pad = (n) => (n < 10 ? "0" + n : "" + n);
    const events = [];
    let workday = 0;
    // Working days from Monday 2 November to Friday 11 December 2026
    for (let i = 0; i < 40; i++) {
        if (i % 7 > 4) continue;
        workday += 1;
        const day = i < 29 ? "2026-11-" + pad(i + 2) : "2026-12-" + pad(i - 28);
        const count = i === 39 ? 2 : 10;
        for (let k = 0; k < count; k++) {
            let user = users[(workday * 3 + k * 5) % 7];
            if (user.id === "u_1007" && i > 25) user = users[4];
            const file = files[(i * 5 + k * 3) % 14];
            const signIn = k === 0;
            events.push({
                at: day + "T" + pad(8 + k) + ":" + pad((i * 13 + k * 17) % 60) + ":" + pad((i * 7 + k * 23) % 60) + "Z",
                userId: user.id,
                action: signIn ? "sign_in" : actions[(i + k * 2) % 7],
                fileName: signIn ? null : file[0],
                folder: signIn ? null : file[1],
                sharedWith: null,
                ipAddress: "192.0.2.14",
            });
        }
    }
    const extra = (at, userId, action, file, sharedWith, ipAddress) => events.push({
        at,
        userId,
        action,
        fileName: file === null ? null : files[file][0],
        folder: file === null ? null : files[file][1],
        sharedWith,
        ipAddress,
    });
    extra("2026-11-17T11:42:09Z", "u_1005", "share", 5, "info@holroydplumbing.example", "192.0.2.14");
    extra("2026-11-28T21:06:12Z", "u_1007", "sign_in", null, null, "203.0.113.77");
    extra("2026-11-28T21:09:40Z", "u_1007", "view", 4, null, "203.0.113.77");
    extra("2026-11-28T21:11:03Z", "u_1007", "download", 4, null, "203.0.113.77");
    extra("2026-11-28T21:14:55Z", "u_1007", "download", 0, null, "203.0.113.77");
    extra("2026-12-01T14:20:31Z", "u_1001", "share", 3, "hello@calderyoga.example", "192.0.2.14");
    extra("2026-12-02T18:32:27Z", "u_1007", "sign_in", null, null, "203.0.113.77");
    extra("2026-12-02T18:35:08Z", "u_1007", "download", 1, null, "203.0.113.77");
    extra("2026-12-02T18:41:30Z", "u_1007", "share", 0, "j.pfeiffer.tax@mailbox.example", "203.0.113.77");
    extra("2026-12-07T07:55:44Z", "u_1007", "sign_in", null, null, "198.51.100.23");
    extra("2026-12-07T07:58:19Z", "u_1007", "view", 10, null, "198.51.100.23");
    events.sort((a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : 0));
    const log = events.map((e, i) => ({ id: "ev_" + (70000 + events.length - i), ...e }));
    return {
        listUsers() {
            return { users };
        },
        listActivity({ from, to = "9999-12-31", cursor }) {
            if (!from) throw new Error("from is required");
            const start = cursor ? Number(cursor.slice(2)) : 0;
            if (!(start >= 0)) throw new Error("Unknown cursor " + cursor);
            const found = log.filter(e => e.at.slice(0, 10) >= from && e.at.slice(0, 10) <= to);
            return { events: found.slice(start, start + 50), nextCursor: start + 50 < found.length ? "c-" + (start + 50) : null };
        },
    };
}
