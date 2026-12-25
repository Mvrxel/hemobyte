(now) => {
    const projects = [
        { key: "ARC", name: "City archive search", lead: "Ingrid Solheim", repositories: ["archive-search"], versions: ["2.0", "2.1"] },
        { key: "BPP", name: "Building permit portal", lead: "Petra Lindqvist", repositories: ["permit-portal-web", "permit-portal-api"], versions: ["5.1", "5.2", "5.3", "5.4"] },
        { key: "KGA", name: "Kindergarten applications", lead: "Tor Hagen", repositories: ["kindergarten-web", "kindergarten-api"], versions: ["1.8", "1.9"] },
    ];
    const marta = "Marta Kowalska";
    const jonas = "Jonas Eklund";
    const helene = "Helene Brandvold";
    const samir = "Samir Haddad";
    // number, type, title, status, priority, assignee, version, updated
    const issues = [
        [1362, "bug", "Status page shows the wrong case worker after a handover", "done", "high", helene, "5.2", "2026-08-12T10:22:00Z"],
        [1370, "story", "Upload several drawings at once", "done", "medium", marta, "5.2", "2026-08-13T14:05:00Z"],
        [1377, "task", "Move the document store to the new data centre", "done", "high", jonas, "5.2", "2026-08-10T08:48:00Z"],
        [1388, "story", "Applicants can save a draft application", "done", "high", marta, "5.3", "2026-08-28T12:31:00Z"],
        [1391, "bug", "Floor plans over 50 MB cannot be uploaded", "done", "high", jonas, "5.3", "2026-08-26T09:14:00Z"],
        [1394, "story", "Show the name of the case worker on the status page", "in_review", "medium", marta, "5.3", "2026-09-07T13:40:00Z"],
        [1397, "bug", "Wrong fee for garages under 30 square metres", "done", "high", helene, "5.3", "2026-08-31T11:02:00Z"],
        [1402, "story", "Notify neighbours through the digital mailbox", "in_progress", "high", jonas, "5.3", "2026-09-07T15:55:00Z"],
        [1403, "story", "English version of the start page", "done", "low", samir, "5.3", "2026-08-27T08:20:00Z"],
        [1405, "task", "Switch to the new address of the map service", "done", "medium", helene, "5.3", "2026-08-27T14:47:00Z"],
        [1407, "story", "Sign applications with the electronic ID of companies", "todo", "medium", null, "5.4", "2026-08-20T09:00:00Z"],
        [1409, "bug", "Map shows the wrong plot after a search by address", "in_progress", "high", samir, "5.3", "2026-09-04T10:36:00Z"],
        [1411, "story", "Print view of the whole case file", "todo", "low", null, "5.3", "2026-08-19T07:58:00Z"],
        [1412, "bug", "Session ends during a long upload", "done", "medium", marta, "5.3", "2026-09-01T16:09:00Z"],
        [1415, "task", "Remove the old fax form", "cancelled", "low", helene, "5.3", "2026-08-24T12:12:00Z"],
        [1417, "story", "Compare two versions of a drawing", "in_progress", "medium", jonas, "5.4", "2026-09-03T09:27:00Z"],
        [1418, "bug", "Case number is missing in the receipt email", "done", "medium", jonas, "5.3", "2026-09-02T08:33:00Z"],
        [1420, "story", "Filter the case list by district", "in_review", "medium", helene, "5.3", "2026-09-07T11:18:00Z"],
        [1421, "bug", "Empty date fields show 1 January 1970", "done", "low", samir, "5.3", "2026-09-02T13:51:00Z"],
        [1423, "bug", "Screen readers skip the list of errors", "done", "high", marta, "5.3", "2026-09-03T15:24:00Z"],
        [1426, "story", "Reminder seven days before documents are due", "done", "medium", jonas, "5.3", "2026-09-04T14:42:00Z"],
        [1428, "bug", "Duplicate lines in the export for the finance office", "in_progress", "high", helene, "5.3", "2026-09-08T07:45:00Z"],
        [1431, "bug", "Error page has no link back to the application", "done", "low", marta, "5.3", "2026-09-03T15:26:00Z"],
        [1433, "bug", "Search ignores house number suffixes", "todo", "medium", null, null, "2026-09-04T09:10:00Z"],
        [1435, "story", "Statistics on processing times", "todo", "low", samir, "5.4", "2026-09-07T08:05:00Z"],
    ].map(r => ({
        key: "BPP-" + r[0], type: r[1], title: r[2], status: r[3], priority: r[4], assignee: r[5], fixVersion: r[6], updatedAt: r[7],
    }));
    // number, title, author, state, draft, issue numbers, created, merged
    const web = [
        [862, "Statistics page, first sketch", samir, "open", true, [1435], "2026-09-08T07:26", null],
        [861, "Page for messages to neighbours", jonas, "open", true, [1402], "2026-09-07T11:48", null],
        [860, "Update the test browsers", helene, "merged", false, [], "2026-09-07T06:15", "2026-09-07"],
        [859, "District filter in the case list", helene, "open", false, [1420], "2026-09-04T09:37", null],
        [858, "Case worker name on the status page", marta, "open", false, [1394], "2026-09-03T13:20", null],
        [857, "Viewer for two drawings side by side", jonas, "open", true, [1417], "2026-09-03T09:04", null],
        [856, "Tidy up the style sheets", samir, "closed", false, [], "2026-09-02T14:31", null],
        [855, "Error list: read aloud, link back to the application", marta, "merged", false, [1423, 1431], "2026-09-02T10:12", "2026-09-03"],
        [853, "Leave empty date fields empty", samir, "merged", false, [1421], "2026-09-01T12:45", "2026-09-02"],
        [851, "Map: centre on the plot instead of the street", samir, "closed", false, [1409], "2026-08-31T15:08", null],
        [849, "Keep the session alive during uploads", marta, "merged", false, [1412], "2026-08-31T11:53", "2026-09-01"],
        [848, "Weekly package updates", helene, "merged", false, [], "2026-08-31T06:00", "2026-08-31"],
        [846, "Start page in English", samir, "merged", false, [1403], "2026-08-26T13:29", "2026-08-27"],
        [845, "Longer sessions for everyone", marta, "closed", false, [1412], "2026-08-26T09:41", null],
        [842, "Save and reopen a draft application", marta, "merged", false, [1388], "2026-08-24T10:17", "2026-08-28"],
        [840, "Weekly package updates", helene, "merged", false, [], "2026-08-24T06:00", "2026-08-24"],
        [837, "Fix the spacing in the footer", samir, "merged", false, [], "2026-08-20T06:52", "2026-08-20"],
        [833, "Upload several drawings", marta, "merged", false, [1370], "2026-08-11T14:06", "2026-08-13"],
        [831, "Status page: ask for the current case worker", helene, "merged", false, [1362], "2026-08-11T09:33", "2026-08-12"],
        [829, "Weekly package updates", helene, "merged", false, [], "2026-08-10T06:00", "2026-08-10"],
        [826, "New icons for file types", samir, "merged", false, [], "2026-08-06T12:24", "2026-08-07"],
        [822, "Show the opening hours of the office", marta, "merged", false, [], "2026-08-04T08:58", "2026-08-05"],
    ];
    const api = [
        [631, "Send reminders for missing documents", jonas, "open", false, [1426], "2026-09-04T14:39", null],
        [629, "Return the district with every case", helene, "open", false, [1420], "2026-09-03T10:55", null],
        [626, "Connect the digital mailbox", jonas, "merged", false, [1402], "2026-09-01T09:22", "2026-09-04"],
        [624, "Case number in the receipt email", jonas, "merged", false, [1418], "2026-08-31T13:47", "2026-09-02"],
        [623, "Weekly package updates", helene, "merged", false, [], "2026-08-31T06:00", "2026-08-31"],
        [621, "Fee table: garages under 30 square metres", helene, "merged", false, [1397], "2026-08-28T11:16", "2026-08-31"],
        [619, "New address of the map service", helene, "merged", false, [1405], "2026-08-26T08:35", "2026-08-27"],
        [617, "Accept files up to 200 MB", jonas, "merged", false, [1391], "2026-08-25T12:03", "2026-08-26"],
        [613, "Store draft applications", marta, "merged", false, [1388], "2026-08-21T13:14", "2026-08-25"],
        [610, "Return the current case worker only", helene, "merged", false, [1362], "2026-08-11T10:40", "2026-08-12"],
        [606, "Document store: new data centre", jonas, "merged", false, [1377], "2026-08-06T09:19", "2026-08-10"],
        [604, "Weekly package updates", helene, "merged", false, [], "2026-08-03T06:00", "2026-08-03"],
    ];
    const toPullRequest = repository => p => ({
        number: p[0],
        repository,
        title: p[1],
        author: p[2],
        state: p[3],
        draft: p[4],
        linkedIssues: p[5].map(n => "BPP-" + n),
        createdAt: p[6] + ":00Z",
        mergedAt: p[7] && p[7] + "T0" + (7 + p[0] % 3) + ":" + (10 + p[0] % 43) + ":00Z",
    });
    const pullRequests = {
        "archive-search": [],
        "kindergarten-api": [],
        "kindergarten-web": [],
        "permit-portal-api": api.map(toPullRequest("permit-portal-api")),
        "permit-portal-web": web.map(toPullRequest("permit-portal-web")),
    };
    return {
        listProjects() {
            return { projects };
        },
        searchIssues({ projectKey, fixVersion, status, assignee }) {
            if (!projects.some(p => p.key === projectKey)) throw new Error("Project not found: " + projectKey);
            const found = issues.filter(i =>
                i.key.split("-")[0] === projectKey &&
                (!fixVersion || i.fixVersion === fixVersion) &&
                (!status || i.status === status) &&
                (!assignee || i.assignee === assignee));
            return { issues: found, total: found.length };
        },
        listPullRequests({ repository, state, page = 1 }) {
            if (!pullRequests[repository]) throw new Error("Repository not found: " + repository);
            const found = pullRequests[repository].filter(p => !state || p.state === state);
            return { pullRequests: found.slice((page - 1) * 20, page * 20), nextPage: page * 20 < found.length ? page + 1 : null };
        },
    };
}
