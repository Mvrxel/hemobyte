(now) => {
    // id, version, environment, status, start, end, rolled back, deployed by, approved by, change
    const rows = [
        ["dep-7731", "8.15.3", "production", "succeeded", "2026-02-18T23:35:12Z", "2026-02-18T23:49:50Z", null, "Priya Raman", "Hélène Tremblay", "CHG-11873"],
        ["dep-7726", "8.15.3", "staging", "succeeded", "2026-02-18T16:02:44Z", "2026-02-18T16:11:09Z", null, "Priya Raman", null, null],
        ["dep-7719", "8.15.2", "production", "succeeded", "2026-02-17T19:12:08Z", "2026-02-17T19:25:41Z", null, "Priya Raman", "Marc-André Gagnon", "CHG-11869"],
        ["dep-7716", "8.15.2", "staging", "succeeded", "2026-02-17T18:44:30Z", "2026-02-17T18:52:57Z", null, "Priya Raman", null, null],
        ["dep-7714", "8.15.1", "production", "failed", "2026-02-17T18:20:19Z", "2026-02-17T18:26:02Z", null, "Priya Raman", "Marc-André Gagnon", "CHG-11868"],
        ["dep-7712", "8.15.1", "staging", "succeeded", "2026-02-17T17:55:40Z", "2026-02-17T18:04:11Z", null, "Owen Fairbairn", null, null],
        ["dep-7709", "8.15.0", "production", "rolled_back", "2026-02-17T15:52:10Z", "2026-02-17T16:05:33Z", "2026-02-17T17:20:47Z", "Owen Fairbairn", "Marc-André Gagnon", "CHG-11861"],
        ["dep-7701", "8.15.0", "staging", "succeeded", "2026-02-16T15:14:02Z", "2026-02-16T15:22:38Z", null, "Owen Fairbairn", null, null],
        ["dep-7688", "8.15.0", "staging", "failed", "2026-02-13T20:31:55Z", "2026-02-13T20:34:20Z", null, "Owen Fairbairn", null, null],
        ["dep-7674", "8.14.2", "production", "succeeded", "2026-02-12T23:40:02Z", "2026-02-12T23:54:19Z", null, "Colin Whitfield", "Hélène Tremblay", "CHG-11840"],
        ["dep-7670", "8.14.2", "staging", "succeeded", "2026-02-12T18:08:47Z", "2026-02-12T18:17:05Z", null, "Colin Whitfield", null, null],
        ["dep-7642", "8.14.1", "production", "succeeded", "2026-02-05T23:33:29Z", "2026-02-05T23:47:12Z", null, "Priya Raman", "Hélène Tremblay", "CHG-11806"],
        ["dep-7637", "8.14.1", "staging", "succeeded", "2026-02-05T15:20:10Z", "2026-02-05T15:28:49Z", null, "Priya Raman", null, null],
        ["dep-7611", "8.14.0", "production", "rolled_back", "2026-01-29T23:31:03Z", "2026-01-29T23:45:26Z", "2026-01-30T01:12:40Z", "Owen Fairbairn", "Marc-André Gagnon", "CHG-11772"],
        ["dep-7602", "8.14.0", "staging", "succeeded", "2026-01-28T14:40:51Z", "2026-01-28T14:49:33Z", null, "Owen Fairbairn", null, null],
        ["dep-7560", "8.13.4", "production", "succeeded", "2026-01-20T23:30:44Z", "2026-01-20T23:44:08Z", null, "Colin Whitfield", "Hélène Tremblay", "CHG-11725"],
        ["dep-7555", "8.13.4", "staging", "succeeded", "2026-01-20T16:12:16Z", "2026-01-20T16:20:59Z", null, "Colin Whitfield", null, null],
        ["dep-7518", "8.13.3", "production", "succeeded", "2026-01-13T23:32:38Z", "2026-01-13T23:46:15Z", null, "Priya Raman", "Marc-André Gagnon", "CHG-11690"],
        ["dep-7511", "8.13.3", "staging", "succeeded", "2026-01-13T15:01:27Z", "2026-01-13T15:09:40Z", null, "Priya Raman", null, null],
        ["dep-7433", "8.13.2", "production", "succeeded", "2025-12-11T23:30:09Z", "2025-12-11T23:43:52Z", null, "Owen Fairbairn", "Hélène Tremblay", "CHG-11604"],
        ["dep-7428", "8.13.2", "staging", "succeeded", "2025-12-11T14:22:33Z", "2025-12-11T14:31:18Z", null, "Owen Fairbairn", null, null],
        ["dep-7390", "8.13.1", "production", "succeeded", "2025-12-02T23:34:57Z", "2025-12-02T23:48:21Z", null, "Colin Whitfield", "Marc-André Gagnon", "CHG-11566"],
        ["dep-7386", "8.13.1", "staging", "succeeded", "2025-12-02T17:45:00Z", "2025-12-02T17:53:36Z", null, "Colin Whitfield", null, null],
        ["dep-7341", "8.13.0", "production", "succeeded", "2025-11-20T23:31:48Z", "2025-11-20T23:46:30Z", null, "Priya Raman", "Hélène Tremblay", "CHG-11519"],
        ["dep-7333", "8.13.0", "staging", "succeeded", "2025-11-19T15:36:22Z", "2025-11-19T15:45:07Z", null, "Priya Raman", null, null],
    ];
    const deployments = rows.map(([id, version, environment, status, startedAt, finishedAt, rolledBackAt, deployedBy, approvedBy, changeNumber]) =>
        ({ id, service: "efile-intake", version, environment, status, startedAt, finishedAt, rolledBackAt, deployedBy, approvedBy, changeNumber }));

    return {
        listDeployments({ service, environment, page = 1 }) {
            if (service !== "efile-intake") throw new Error("Unknown service: " + service);
            const found = deployments.filter(d => !environment || d.environment === environment);
            return {
                deployments: found.slice((page - 1) * 20, page * 20),
                nextPage: page * 20 < found.length ? page + 1 : null,
            };
        },
    };
}
