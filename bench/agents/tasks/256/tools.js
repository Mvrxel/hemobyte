(now) => {
    const users = [
        ["frejah", "Freja Holm", "Senior developer"],
        ["mikkelb", "Mikkel Bach", "Developer"],
        ["sanne-t", "Sanne Thomsen", "Developer"],
        ["oskarl", "Oskar Lund", "Developer"],
        ["larsv", "Lars Vestergaard", "Architect"],
        ["idakr", "Ida Kragh", "Senior developer"],
        ["jakobn", "Jakob Nørgaard", "Developer"],
        ["aisha-m", "Aisha Mahmoud", "Developer"],
        ["emilj", "Emil Juhl", null],
        ["nadiap", "Nadia Petersen", "Developer"],
    ].map(u => ({
        login: u[0],
        name: u[1],
        email: u[1].toLowerCase().replace("ø", "oe").split(" ").join(".") + "@publicradio.example",
        jobTitle: u[2],
    }));
    const mail = login => users.find(u => u.login === login).email;
    const R = "requested";
    // repository, number, title, author, draft, reviewers, created
    const pullRequests = [
        ["live-stream-player", 1204, "Subtitles for the evening news", "nadiap", false, [["mikkelb", R], ["sanne-t", R]], "2026-07-21T13:42:00Z"],
        ["podcast-feed", 377, "Try a new cache for cover images", "emilj", true, [], "2026-07-21T11:05:00Z"],
        ["programme-guide", 890, "Show repeats in grey", "oskarl", false, [["idakr", R]], "2026-07-21T08:30:00Z"],
        ["programme-guide", 889, "Search by presenter", "jakobn", false, [["sanne-t", R]], "2026-07-20T14:18:00Z"],
        ["live-stream-player", 1201, "Fix the volume button on tablets", "idakr", false, [["larsv", R]], "2026-07-20T12:51:00Z"],
        ["podcast-feed", 374, "Add chapters to the feed", "larsv", false, [["idakr", "approved"], ["mikkelb", R]], "2026-07-17T09:27:00Z"],
        ["news-app-backend", 652, "Push messages for regional news", "aisha-m", false, [["frejah", R], ["mikkelb", R]], "2026-07-16T15:09:00Z"],
        ["programme-guide", 884, "Speed up the week view", "emilj", false, [["oskarl", R]], "2026-07-16T10:44:00Z"],
        ["news-app-backend", 650, "Delete drafts after 30 days", "emilj", false, [["frejah", "changes_requested"]], "2026-07-15T13:36:00Z"],
        ["live-stream-player", 1196, "Remember the last channel", "aisha-m", false, [["frejah", R], ["oskarl", R]], "2026-07-15T08:12:00Z"],
        ["podcast-feed", 371, "Send the length of each episode in seconds", "jakobn", false, [["frejah", R]], "2026-07-14T12:20:00Z"],
        ["news-app-backend", 645, "Store times of articles with their time zone", "nadiap", false, [["larsv", "approved"], ["idakr", "approved"]], "2026-07-13T09:58:00Z"],
        ["programme-guide", 871, "Print version of the guide", "sanne-t", false, [["larsv", "commented"], ["jakobn", R]], "2026-07-09T14:33:00Z"],
    ].map(p => ({
        id: "pr_" + p[0].split("-")[0] + p[1],
        repository: p[0],
        number: p[1],
        title: p[2],
        author: p[3],
        draft: p[4],
        reviewers: p[5].map(r => ({ login: r[0], state: r[1] })),
        createdAt: p[6],
        url: "https://code.publicradio.example/" + p[0] + "/pull/" + p[1],
    }));
    // employee, type, status, first day, last day, back on
    const absences = [
        ["idakr", "holiday", "approved", "2026-07-06", "2026-07-21", "2026-07-22"],
        ["frejah", "holiday", "approved", "2026-07-13", "2026-07-31", "2026-08-03"],
        ["mikkelb", "holiday", "approved", "2026-07-20", "2026-07-24", "2026-07-27"],
        ["oskarl", "holiday", "cancelled", "2026-07-20", "2026-07-31", "2026-08-03"],
        ["sanne-t", "training", "approved", "2026-07-22", "2026-07-22", "2026-07-23"],
        ["larsv", "holiday", "approved", "2026-07-27", "2026-08-14", "2026-08-17"],
        ["nadiap", "holiday", "requested", "2026-08-03", "2026-08-07", "2026-08-10"],
        ["jakobn", "holiday", "approved", "2026-08-10", "2026-08-21", "2026-08-24"],
        ["aisha-m", "parental_leave", "approved", "2026-10-01", "2027-03-31", "2027-04-01"],
    ].map((a, i) => ({
        id: "abs-" + (5512 + i * 9),
        employeeName: users.find(u => u.login === a[0]).name,
        employeeEmail: mail(a[0]),
        type: a[1],
        status: a[2],
        firstDay: a[3],
        lastDay: a[4],
        backOn: a[5],
    }));
    const sent = [];
    return {
        listOpenPullRequests({ repository }) {
            return { pullRequests: pullRequests.filter(p => !repository || p.repository === repository) };
        },
        getUser({ login }) {
            const user = users.find(u => u.login === login);
            if (!user) throw new Error("User not found: " + login);
            return user;
        },
        listAbsences({ from, to }) {
            return { absences: absences.filter(a => a.firstDay <= to && a.lastDay >= from) };
        },
        sendChatMessage({ toEmail, text }) {
            if (!users.some(u => u.email === toEmail)) throw new Error("Nobody has the address " + toEmail);
            if (!text) throw new Error("The message is empty");
            sent.push({ toEmail, text });
            const n = sent.length;
            return { messageId: "msg-" + (90310 + n), sentAt: "2026-07-22T07:30:" + (n < 10 ? "0" : "") + n + "Z" };
        },
    };
}
