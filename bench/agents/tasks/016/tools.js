(now) => {
    const people = {
        priya: ["Priya Nair", "priya.nair@hanseatic-insurance.example"],
        lukas: ["Lukas Meindl", "lukas.meindl@hanseatic-insurance.example"],
        sofia: ["Sofia Marchetti", "sofia.marchetti@hanseatic-insurance.example"],
        daniel: ["Daniel Osei", "daniel.osei@hanseatic-insurance.example"],
        tomasz: ["Tomasz Wieczorek", "tomasz.wieczorek@hanseatic-insurance.example"],
        annika: ["Annika Brandt", "annika.brandt@hanseatic-insurance.example"],
    };
    // number, branch, sha, message, author, status, failed stage, started, finished
    const rows = [
        [4471, "main", "e41b07c", "Show the claim reference on the upload page (#2318)", "priya", "running", null, "2026-03-17T08:31:12Z", null],
        [4470, "feature/claim-timeline", "90d3fa1", "Timeline: show letters as well", "annika", "failed", "unit-tests", "2026-03-17T08:05:40Z", "2026-03-17T08:11:02Z"],
        [4469, "main", "b7c2e95", "Fix a typo in the hail damage form (#2321)", "lukas", "failed", "integration-tests", "2026-03-17T07:52:09Z", "2026-03-17T08:13:47Z"],
        [4468, "fix/iban-check", "3fa8810", "Accept IBANs with spaces", "daniel", "passed", null, "2026-03-17T07:20:33Z", "2026-03-17T07:43:18Z"],
        [4467, "main", "5d90a3e", "Remember the list of repair shops for an hour (#2316)", "sofia", "failed", "integration-tests", "2026-03-16T16:48:55Z", "2026-03-16T17:10:21Z"],
        [4466, "main", "c1167bd", "Move the postcode lookup to the shared service (#2309)", "daniel", "cancelled", null, "2026-03-16T16:41:30Z", "2026-03-16T16:49:01Z"],
        [4465, "feature/claim-timeline", "77ab042", "Timeline: first version", "annika", "passed", null, "2026-03-16T15:30:14Z", "2026-03-16T15:52:40Z"],
        [4464, "main", "a08f5c4", "Log the policy number with every failed upload (#2314)", "priya", "failed", "integration-tests", "2026-03-16T15:05:27Z", "2026-03-16T15:26:59Z"],
        [4463, "main", "2e6d9b8", "Upgrade the PDF generator to 6.0 for claim letters (#2298)", "tomasz", "failed", "integration-tests", "2026-03-16T13:27:48Z", "2026-03-16T13:49:05Z"],
        [4462, "fix/iban-check", "d5520ce", "Check the IBAN before saving", "daniel", "failed", "lint", "2026-03-16T13:02:11Z", "2026-03-16T13:03:36Z"],
        [4461, "main", "84fe1a7", "Allow HEIC photos in the damage report (#2311)", "sofia", "passed", null, "2026-03-16T11:46:20Z", "2026-03-16T12:08:44Z"],
        [4460, "feature/pdf-6", "f3b91d0", "Adjust the letter templates to the new generator", "tomasz", "passed", null, "2026-03-16T10:58:02Z", "2026-03-16T11:19:30Z"],
        [4459, "main", "6bc04e2", "Raise the contrast of the buttons in the claim form (#2307)", "annika", "passed", null, "2026-03-16T09:20:51Z", "2026-03-16T09:42:16Z"],
        [4458, "main", "19e7d3f", "Use the new address of the document archive (#2310)", "daniel", "passed", null, "2026-03-13T15:33:08Z", "2026-03-13T15:54:47Z"],
        [4457, "main", "ab35c60", "Fix the rounding of the excess in the summary (#2306)", "lukas", "passed", null, "2026-03-13T14:10:39Z", "2026-03-13T14:32:12Z"],
        [4456, "main", "70f2b1d", "Show the excess in the claim summary (#2301)", "lukas", "failed", "unit-tests", "2026-03-13T12:55:17Z", "2026-03-13T13:01:25Z"],
        [4455, "feature/pdf-6", "8c4da9e", "Try out the new PDF generator", "tomasz", "failed", "integration-tests", "2026-03-13T11:40:00Z", "2026-03-13T12:01:33Z"],
        [4454, "main", "e2951fa", "Delete the unused fax settings (#2303)", "priya", "passed", null, "2026-03-13T09:14:26Z", "2026-03-13T09:35:58Z"],
        [4453, "main", "4d7ec83", "Sort open claims by date of damage (#2299)", "sofia", "passed", null, "2026-03-12T16:02:45Z", "2026-03-12T16:24:09Z"],
        [4452, "main", "b96a02f", "Send the receipt for uploads in the language of the customer (#2295)", "annika", "passed", null, "2026-03-12T13:37:31Z", "2026-03-12T13:59:20Z"],
        [4451, "fix/duplicate-claims", "05cdd7b", "Warn about a second claim for the same day", "priya", "passed", null, "2026-03-12T10:21:54Z", "2026-03-12T10:43:37Z"],
        [4450, "main", "fa1836c", "Update the list of holidays for 2026 (#2297)", "daniel", "passed", null, "2026-03-12T08:49:10Z", "2026-03-12T09:10:42Z"],
    ];
    const otherRows = [
        [902, "main", "3b77e10", "Add the tariff for e-bikes (#411)", "lukas", "passed", null, "2026-03-16T14:18:00Z", "2026-03-16T14:26:31Z"],
        [901, "main", "9ac5f42", "Round premiums to full cents (#409)", "priya", "passed", null, "2026-03-11T09:03:22Z", "2026-03-11T09:11:50Z"],
    ];
    const toBuild = repository => r => ({
        id: "bld_" + repository.slice(0, 2) + r[0],
        number: r[0],
        repository,
        branch: r[1],
        commit: { sha: r[2], message: r[3], authorName: people[r[4]][0], authorEmail: people[r[4]][1] },
        status: r[5],
        failedStage: r[6],
        startedAt: r[7],
        finishedAt: r[8],
    });
    const repositories = {
        "claims-portal": rows.map(toBuild("claims-portal")),
        "tariff-service": otherRows.map(toBuild("tariff-service")),
    };
    return {
        listBuilds({ repository, branch, limit = 20 }) {
            const builds = repositories[repository];
            if (!builds) throw new Error("Repository not found: " + repository);
            if (limit < 1 || limit > 100) throw new Error("limit must be between 1 and 100");
            return { builds: builds.filter(b => !branch || b.branch === branch).slice(0, limit) };
        },
    };
}
