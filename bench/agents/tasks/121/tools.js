(now) => {
    // Full commit id from its first seven characters.
    const full = short => {
        const digits = "0123456789abcdef";
        let id = short;
        for (let i = 0; i < 33; i++) id += digits[(short.charCodeAt(i % 7) * (i + 3) + i * i * 5) % 16];
        return id;
    };
    const me = "Signe Madsen";
    const helper = "Oskar Lindqvist";
    // Oldest first.
    const rows = [
        ["4be1907", me, "2026-03-29T18:12:40Z", "feat(patterns): add notes to a pattern\n\nCloses #120", 6],
        ["d20c7f3", me, "2026-04-04T09:31:05Z", "fix(counter): do not skip a row on a double tap\n\nFixes #138", 2],
        ["81aa6e5", me, "2026-04-05T16:20:51Z", "chore: set version to 2.3.0", 1],
        ["f5937bc", me, "2026-04-12T10:44:17Z", "fix(backup): save the backup when the phone is nearly full\n\nFixes #145", 3],
        ["0c6d2e8", me, "2026-04-12T11:02:33Z", "chore: set version to 2.3.1", 1],
        ["a713f40", helper, "2026-04-15T19:05:22Z", "docs: correct the link to the pattern guide", 1],
        ["39e8b1d", me, "2026-04-18T08:48:09Z", "feat(counter): undo the last ten taps\n\nTen is enough for one row of lace, and it keeps the list short.\n\nCloses #141", 7],
        ["c4f0762", me, "2026-04-18T14:27:56Z", "fix(counter): keep the screen on while a row is open\n\nFixes #156", 2],
        ["6b1d9ea", me, "2026-04-19T07:58:30Z", "chore: update the build image", 1],
        ["e8257c4", helper, "2026-04-23T20:16:48Z", "feat(patterns): sort patterns by last used", 4],
        ["17fa3b9", me, "2026-04-26T13:39:11Z", "refactor(storage): split reading and writing of projects", 11],
        ["b06e5d2", me, "2026-05-01T09:22:37Z", "fix(backup): restore photos from backups made on older phones\n\nFixes #149", 3],
        ["5d94c81", me, "2026-05-01T10:03:14Z", "test(counter): cover undo across two projects", 2],
        ["92c7e0f", me, "2026-05-03T17:51:45Z", "feat(stats): show stitches per week as a chart\n\nWeeks start on Monday. Empty weeks are shown as well.\n\nCloses #133", 9],
        ["f3180ad", me, "2026-05-03T17:55:02Z", "Merge branch 'stats-chart'", 9],
        ["2ea65b7", me, "2026-05-08T18:33:29Z", "fix(timer): stop the timer when a project is archived\n\nFixes #160", 2],
        ["8d4b9f1", me, "2026-05-09T08:14:53Z", "chore(texts): get the latest translations", 14],
        ["cb72e06", helper, "2026-05-10T15:46:20Z", "feat(share): export a project as a PDF\n\nCloses #118", 8],
        ["70a9d3c", helper, "2026-05-10T16:12:08Z", "fix: typo in the Danish welcome text", 1],
        ["e15c84b", me, "2026-05-14T07:37:41Z", "style: tidy up the settings screen files", 5],
        ["36f7b2a", me, "2026-05-16T11:29:34Z", "fix(stats): count ripped rows only once\n\nFixes #163", 2],
        ["d9e0415", helper, "2026-05-17T14:08:59Z", "fix(patterns): show long pattern names in full\n\nFixes #158", 2],
        ["4a83cf6", me, "2026-05-20T19:40:16Z", "Revert \"feat(share): export a project as a PDF\"\n\nThis reverts commit " + full("cb72e06") + ".\n\nThe pages come out blank on tablets. Next version.", 8],
        ["b7d21e9", me, "2026-05-24T09:17:02Z", "feat(counter): second counter for repeats\n\nCloses #97", 10],
        ["1c5f8a4", me, "2026-05-25T06:55:27Z", "chore: update the build image", 1],
        ["a92e6d0", me, "2026-05-27T18:21:43Z", "Revert \"fix(patterns): show long pattern names in full\"\n\nThis reverts commit " + full("d9e0415") + ".\n\nPushes the buttons off the screen on small phones.", 2],
        ["68b3f7e", helper, "2026-05-29T20:02:36Z", "fix(patterns): wrap long pattern names over two lines\n\nFixes #158", 3],
        ["f04d1c5", me, "2026-06-05T17:44:50Z", "feat(settings): dark theme that follows the phone\n\nCloses #124", 13],
        ["2b9ac73", me, "2026-06-05T17:48:19Z", "Merge branch 'dark-theme'", 13],
        ["9f6e08d", helper, "2026-06-07T10:35:07Z", "docs: add pictures of the new chart", 4],
        ["53c1ab8", me, "2026-06-11T16:58:25Z", "chore: set version to 2.4.0", 1],
    ];
    const commits = rows.map(r => ({ id: full(r[0]), author: r[1], committedAt: r[2], message: r[3], filesChanged: r[4] }));
    commits.reverse();
    const tags = [
        { name: "v2.3.1", commitId: full("0c6d2e8"), taggedAt: "2026-04-12T11:04:10Z" },
        { name: "v2.3.0", commitId: full("81aa6e5"), taggedAt: "2026-04-05T16:22:27Z" },
    ];
    return {
        listTags() {
            return { tags };
        },
        listCommits({ after, page = 1 }) {
            let found = commits;
            if (after) {
                const tag = tags.find(t => t.name === after);
                const index = commits.findIndex(c => c.id === (tag ? tag.commitId : after));
                if (index < 0) throw new Error("No such tag or commit: " + after);
                found = commits.slice(0, index);
            }
            return { commits: found.slice((page - 1) * 20, page * 20), nextPage: page * 20 < found.length ? page + 1 : null };
        },
    };
}
