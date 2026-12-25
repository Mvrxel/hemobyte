(now) => {
    const nowText = "2026-04-08T18:30:00Z";
    const w = "waiting for reporter";
    const issues = [
        [318, "Import stops at 99 %", "mbrandt", "open", ["bug", w], false, 3, "2026-04-03T09:12:44Z", "2026-04-06T07:55:10Z"],
        [317, "Show wind direction as an arrow", "thermal_tina", "open", ["idea"], false, 1, "2026-04-02T18:40:02Z", "2026-04-03T06:21:39Z"],
        [315, "Altitude graph is empty after the update", "jorisvdb", "open", ["bug", w], false, 4, "2026-03-28T14:33:51Z", "2026-04-02T19:08:27Z"],
        [314, "Crash when a flight has no landing", "pilotperez", "open", ["bug"], false, 6, "2026-03-27T08:05:13Z", "2026-04-07T20:14:00Z"],
        [311, "Upload to the club server times out", "aeroclub-lenk", "open", ["bug", w], false, 2, "2026-03-19T16:27:35Z", "2026-03-24T10:43:58Z"],
        [309, "Norwegian translation", "ksolberg", "closed", ["translation"], false, 5, "2026-03-15T12:00:20Z", "2026-03-22T17:36:41Z"],
        [306, "Map tiles stay grey", "mbrandt", "open", ["bug", w], false, 2, "2026-03-08T19:51:06Z", "2026-03-11T08:19:33Z"],
        [304, "Sort flights by distance", "gleitfritz", "open", ["idea"], false, 0, "2026-03-05T07:44:12Z", "2026-03-05T07:44:12Z"],
        [301, "Flight time is one hour too long", "s.okafor", "open", ["bug", w], false, 5, "2026-02-21T11:09:47Z", "2026-03-02T21:30:15Z"],
        [299, "Password shown in the log file", "h4ndle", "closed", ["bug", "security"], false, 7, "2026-02-17T22:13:29Z", "2026-02-19T09:02:54Z"],
        [296, "Vario sound keeps playing", "thermal_tina", "open", ["bug", w], false, 1, "2026-02-10T15:36:18Z", "2026-02-12T18:47:03Z"],
        [293, "Export for the league website", "aeroclub-lenk", "open", ["idea"], false, 9, "2026-02-01T10:22:40Z", "2026-03-30T13:05:26Z"],
        [290, "Cannot read files from my new instrument", "ruedi_m", "open", ["bug", w], false, 3, "2026-01-19T17:58:09Z", "2026-01-27T07:14:52Z"],
        [288, "Take-off is found too early", "pilotperez", "open", ["bug", w], false, 4, "2026-01-09T13:41:55Z", "2026-01-16T20:26:37Z"],
        [285, "Statistics page is blank in January", "gleitfritz", "closed", ["bug"], false, 3, "2026-01-02T09:17:24Z", "2026-01-04T16:50:08Z"],
        [283, "Window opens outside the screen", "nolwenn", "open", ["bug", w], false, 2, "2025-12-20T08:29:31Z", "2025-12-29T19:33:12Z"],
        [281, "Program does not start after the update", "dgrieve", "open", ["bug", w], false, 6, "2025-12-13T18:04:46Z", "2025-12-21T11:48:20Z"],
        [280, "Read this before you report an import problem", "maintainer", "open", ["help", w], true, 0, "2025-12-12T07:30:00Z", "2025-12-12T07:30:00Z"],
        [277, "Photos are attached to the wrong flight", "s.okafor", "open", ["bug", w], false, 3, "2025-12-03T20:15:57Z", "2025-12-10T06:59:44Z"],
        [274, "Print a logbook page", "ruedi_m", "open", ["idea"], false, 2, "2025-11-27T12:38:03Z", "2025-12-05T15:21:49Z"],
        [272, "Search finds nothing with umlauts", "gleitfritz", "closed", ["bug", w], false, 5, "2025-11-22T09:46:11Z", "2025-12-01T08:10:36Z"],
        [270, "Colours are hard to see in sunlight", "thermal_tina", "open", ["idea", w], false, 1, "2025-11-15T16:07:28Z", "2025-11-18T17:42:05Z"],
        [268, "Shared links work without signing in", "h4ndle", "open", ["security", w], false, 4, "2025-11-09T21:54:39Z", "2025-11-20T10:16:23Z"],
        [265, "Bluetooth connection drops after ten minutes", "jorisvdb", "open", ["bug", w], false, 7, "2025-11-01T14:23:50Z", "2025-11-14T19:05:18Z"],
        [263, "Distance in miles", "dgrieve", "closed", ["idea"], false, 2, "2025-10-28T08:52:34Z", "2025-11-08T12:31:07Z"],
        [261, "Wrong country for sites near the border", "nolwenn", "open", ["bug"], false, 3, "2025-10-20T17:11:02Z", "2025-11-03T09:28:55Z"],
        [258, "Uses a lot of battery on my laptop", "mbrandt", "open", ["bug", w], false, 2, "2025-10-11T10:35:16Z", "2025-10-17T07:49:41Z"],
        [256, "Notes disappear when I change the date", "s.okafor", "open", ["bug", w], false, 3, "2025-10-04T19:26:58Z", "2025-10-12T18:03:22Z"],
        [253, "Two entries for the same flight", "aeroclub-lenk", "open", ["bug", w], false, 1, "2025-09-27T13:48:07Z", "2025-09-30T20:37:14Z"],
        [250, "Dark mode for the map", "thermal_tina", "open", ["idea"], false, 8, "2025-09-18T06:20:43Z", "2026-01-22T21:44:30Z"],
        [247, "Installer asks for administrator rights", "dgrieve", "open", ["question", w], false, 2, "2025-09-06T15:59:29Z", "2025-09-13T08:25:51Z"],
        [244, "Freezes with more than 2,000 flights", "ruedi_m", "open", ["bug", w], false, 5, "2025-08-25T18:32:12Z", "2025-09-09T16:11:36Z"],
        [241, "Glide ratio is negative", "pilotperez", "closed", ["bug"], false, 4, "2025-08-14T11:03:40Z", "2025-08-20T19:58:03Z"],
        [238, "No sound on second screen", "jorisvdb", "open", ["bug", w], false, 0, "2025-08-02T09:41:25Z", "2025-08-02T10:15:48Z"],
        [233, "Backup folder cannot be a network drive", "aeroclub-lenk", "open", ["bug", "help wanted"], false, 3, "2025-07-19T14:17:53Z", "2025-10-01T07:36:19Z"],
        [229, "Site names in Cyrillic show as boxes", "v.dimitrov", "open", ["bug", w], false, 4, "2025-07-05T20:50:06Z", "2025-07-21T17:29:32Z"],
        [221, "Which files do you need for a bug report?", "nolwenn", "closed", ["question", w], false, 2, "2025-06-12T08:08:37Z", "2025-06-15T12:55:09Z"],
        [214, "Import from the old logbook program", "gleitfritz", "open", ["idea", w], false, 6, "2025-05-23T16:44:21Z", "2025-06-30T18:20:47Z"],
    ].map(i => ({
        number: i[0], title: i[1], author: i[2], state: i[3], closeReason: i[3] === "closed" ? "completed" : null,
        labels: i[4], pinned: i[5], commentCount: i[6], createdAt: i[7], updatedAt: i[8],
    }));
    const comments = [];
    let commentCalls = 0;
    let closeCalls = 0;
    const find = number => {
        const issue = issues.find(i => i.number === number);
        if (!issue) throw new Error("404 Issue not found: " + number);
        return issue;
    };
    return {
        listIssues({ state = "open", label, page = 1 }) {
            const found = issues.filter(i => (state === "all" || i.state === state) && (!label || i.labels.indexOf(label) >= 0));
            return {
                issues: found.slice((page - 1) * 20, page * 20).map(i => ({ ...i })),
                totalCount: found.length,
                nextPage: page * 20 < found.length ? page + 1 : null,
            };
        },
        addComment({ issueNumber, body }) {
            const issue = find(issueNumber);
            if (!body) throw new Error("422 Comment is empty");
            commentCalls++;
            if (commentCalls === 3 || commentCalls === 11) throw new Error("503 Service overloaded, please try again");
            comments.push({ issueNumber, body });
            issue.commentCount++;
            issue.updatedAt = nowText;
            return { commentId: 5520810 + comments.length * 7, createdAt: nowText };
        },
        closeIssue({ issueNumber, reason }) {
            const issue = find(issueNumber);
            if (issue.state === "closed") throw new Error("422 Issue is closed already: " + issueNumber);
            closeCalls++;
            if (closeCalls === 6) throw new Error("503 Service overloaded, please try again");
            issue.state = "closed";
            issue.closeReason = reason;
            issue.updatedAt = nowText;
            return { ...issue };
        },
    };
}
