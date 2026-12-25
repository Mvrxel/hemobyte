(now) => {
    const suites = {
        "licence-renewal": [
            ["Sign-in", ["Signs in with a government account", "Locks the account after five wrong codes", "Signs out after 20 minutes without activity", "Sends a new code by text message", "Shows the last sign-in"]],
            ["Renewal form", ["Fills in name and address from the driver record", "Refuses a renewal more than 90 days early", "Asks drivers over 70 about their eyesight", "Keeps the answers when going back a page", "Shows all missing answers at the top", "Lets the driver drop a vehicle category", "Warns when the licence was withdrawn"]],
            ["Photo upload", ["Accepts JPEG and PNG", "Refuses photos under 600 pixels", "Rotates photos taken on a phone", "Takes the photo from the passport record", "Shows a preview before sending", "Explains why a photo was refused"]],
            ["Payment", ["Charges 14 pounds for an online renewal", "Offers another try after a declined card", "Does not charge twice after a reload", "Emails a receipt", "Pays with a mobile wallet", "Shows no payment page to drivers over 70"]],
            ["Change of address", ["Finds flats by postcode", "Accepts an address in Northern Ireland", "Asks for proof when the address is abroad", "Changes the vehicle record as well"]],
            ["Letters", ["Prints the reference number on every letter", "Sends Welsh letters to drivers who chose Welsh", "Puts the return address in the window", "Makes a large print version"]],
            ["Case worker screens", ["Finds a driver by licence number", "Finds a driver by name and date of birth", "Shows who looked at a record", "Puts a renewal on hold", "Hands a case to a colleague", "Exports the daily list"]],
        ],
        "vehicle-tax": [
            ["Tax a vehicle", ["Finds a vehicle by registration number", "Refuses a vehicle without a valid MOT", "Works out the rate from the emissions", "Pays by monthly direct debit"]],
            ["Refunds", ["Refunds full months only", "Sends a cheque when no bank account is known"]],
        ],
    };
    const tests = {};
    Object.keys(suites).forEach(project => {
        tests[project] = [];
        suites[project].forEach((s, si) => s[1].forEach((name, i) => {
            tests[project].push({ testId: (project === "vehicle-tax" ? "VT-" : "LR-") + ((si + 1) * 100 + i + 1), suite: s[0], name });
        }));
    });
    const skipped = ["LR-306", "LR-505"];
    // LR-402: another try after a declined card, LR-404: receipt, LR-501: flats by postcode, LR-703: who looked at a record
    const messages = {
        "LR-203": "Expected the eyesight question, found the summary page",
        "LR-303": "Photo is 90 degrees off",
        "LR-402": "Timed out after 30 s waiting for the button \"Try another card\"",
        "LR-404": "No email arrived within 60 s",
        "LR-501": "Expected 12 flats for SA6 7JL, got 0",
        "LR-602": "Expected Welsh text in line 3, found English",
        "LR-703": "Column \"Viewed by\" is empty",
        "VT-103": "Expected 195.00, got 190.00",
    };
    // id, project, kind, branch, started by, started, finished, failed tests
    const runs = [
        ["run-20954", "licence-renewal", "pull_request", "fix/receipt-email", "Owen Pritchard", "2026-06-10T08:12:41Z", "2026-06-10T08:39:05Z", ["LR-203", "LR-501"]],
        ["run-20951", "vehicle-tax", "nightly", "main", null, "2026-06-10T01:00:04Z", "2026-06-10T01:09:50Z", []],
        ["run-20950", "licence-renewal", "nightly", "main", null, "2026-06-10T01:00:02Z", "2026-06-10T01:44:31Z", ["LR-203", "LR-402", "LR-404", "LR-501", "LR-602", "LR-703"]],
        ["run-20947", "licence-renewal", "manual", "main", "Bethan Hughes", "2026-06-09T15:26:13Z", "2026-06-09T16:08:55Z", ["LR-203", "LR-404", "LR-602"]],
        ["run-20943", "licence-renewal", "pull_request", "feature/wallet-payment", "Imran Sheikh", "2026-06-09T10:47:30Z", "2026-06-09T11:15:12Z", ["LR-203", "LR-602"]],
        ["run-20938", "vehicle-tax", "nightly", "main", null, "2026-06-09T01:00:05Z", "2026-06-09T01:10:12Z", ["VT-103"]],
        ["run-20937", "licence-renewal", "nightly", "main", null, "2026-06-09T01:00:02Z", "2026-06-09T01:43:18Z", ["LR-203", "LR-303", "LR-602"]],
        ["run-20929", "licence-renewal", "nightly", "main", null, "2026-06-08T01:00:03Z", "2026-06-08T01:45:47Z", ["LR-303", "LR-501", "LR-602"]],
        ["run-20922", "licence-renewal", "nightly", "main", null, "2026-06-07T01:00:02Z", "2026-06-07T01:42:56Z", ["LR-303", "LR-602"]],
    ];
    const resultsOf = run => tests[run[1]].map((t, i) => {
        const status = run[7].indexOf(t.testId) >= 0 ? "failed" : skipped.indexOf(t.testId) >= 0 ? "skipped" : "passed";
        return {
            testId: t.testId,
            suite: t.suite,
            name: t.name,
            status,
            durationMs: status === "skipped" ? 0 : 1800 + (i * 7919) % 26000,
            message: status === "failed" ? messages[t.testId] : null,
        };
    });
    return {
        listTestRuns({ project, kind }) {
            if (!tests[project]) throw new Error("Unknown project: " + project);
            return {
                runs: runs.filter(r => r[1] === project && (!kind || r[2] === kind)).map(r => {
                    const count = status => resultsOf(r).filter(t => t.status === status).length;
                    return {
                        id: r[0],
                        project: r[1],
                        kind: r[2],
                        branch: r[3],
                        startedBy: r[4],
                        startedAt: r[5],
                        finishedAt: r[6],
                        totals: { passed: count("passed"), failed: count("failed"), skipped: count("skipped") },
                    };
                }),
            };
        },
        getTestResults({ runId, status }) {
            const run = runs.find(r => r[0] === runId);
            if (!run) throw new Error("Test run not found: " + runId);
            return { runId, results: resultsOf(run).filter(t => !status || t.status === status) };
        },
    };
}
