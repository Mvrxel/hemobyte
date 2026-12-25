(now) => {
    const runs = [
        ["jr-88216", "timetable-export", "completed", "2026-08-20T04:30:01Z", "2026-08-20T04:33:47Z", "schedule"],
        ["jr-88214", "library-accounts-sync", "completed_with_warnings", "2026-08-20T03:15:00Z", "2026-08-20T03:21:12Z", "schedule"],
        ["jr-88213", "admissions-import", "completed_with_warnings", "2026-08-20T02:00:03Z", "2026-08-20T02:02:41Z", "schedule"],
        ["jr-88202", "timetable-export", "completed", "2026-08-19T04:30:01Z", "2026-08-19T04:33:20Z", "schedule"],
        ["jr-88201", "library-accounts-sync", "completed", "2026-08-19T03:15:00Z", "2026-08-19T03:20:55Z", "schedule"],
        ["jr-88199", "admissions-import", "completed_with_warnings", "2026-08-19T02:00:02Z", "2026-08-19T02:01:58Z", "schedule"],
        ["jr-88190", "admissions-import", "completed", "2026-08-18T11:42:30Z", "2026-08-18T11:43:09Z", "Leena Virtanen"],
        ["jr-88187", "admissions-import", "failed", "2026-08-18T02:00:02Z", "2026-08-18T02:00:05Z", "schedule"],
    ].map(r => ({ id: r[0], job: r[1], status: r[2], startedAt: r[3], finishedAt: r[4], startedBy: r[5] }));
    const logs = {
        "jr-88213": [
            "02:00:03 INFO  Admissions import started",
            "02:00:03 INFO  Reading applicants_20260819.csv",
            "02:00:04 INFO  412 rows read",
            "02:00:06 WARN  Row 23: A26-004417 (Okafor, Chidi) rejected: date of birth is missing",
            "02:00:09 WARN  Row 41: A26-004102 (Larsen, Mia) phone number left out: too long",
            "02:00:11 INFO  50 of 412 rows done",
            "02:00:19 WARN  Row 88: A26-003960 (van der Meer, Joost) rejected: unknown degree programme \"BSC-DATASC\"",
            "02:00:22 INFO  100 of 412 rows done",
            "02:00:31 WARN  Row 131: A26-004388 (García López, Lucía) rejected: email address is not valid (lucia.garcia@@posta.example)",
            "02:00:33 WARN  Row 139: A26-004391 (Petrov, Anton) postcode left out: does not match the country",
            "02:00:36 INFO  150 of 412 rows done",
            "02:00:48 WARN  Row 176: A26-004255 (Suryani) rejected: nationality is missing",
            "02:00:52 INFO  200 of 412 rows done",
            "02:01:01 WARN  Row 214: database busy, trying again in 5 s",
            "02:01:06 INFO  Row 214: saved at the second attempt",
            "02:01:14 INFO  250 of 412 rows done",
            "02:01:20 WARN  Row 263: A26-004530 (O'Brien, Siobhán) rejected: already imported as A26-001298",
            "02:01:29 INFO  300 of 412 rows done",
            "02:01:35 WARN  Row 317: A26-003871 (Nguyen, Thi Mai Anh) rejected: school-leaving certificate is missing",
            "02:01:36 WARN  Row 318: A26-003872 (Hakala, Eero) rejected: school-leaving certificate is missing",
            "02:01:47 INFO  350 of 412 rows done",
            "02:02:03 WARN  Row 366: A26-004499 (Weber, Lena) middle name left out: contains a digit",
            "02:02:15 INFO  400 of 412 rows done",
            "02:02:21 WARN  Row 405: A26-004604 (Suleiman, Amina) rejected: unknown degree programme \"MSC-NURS\"",
            "02:02:40 INFO  404 rows saved, 8 rejected",
            "02:02:41 INFO  Admissions import finished",
        ],
        "jr-88199": [
            "02:00:02 INFO  Admissions import started",
            "02:00:02 INFO  Reading applicants_20260818.csv",
            "02:00:03 INFO  287 rows read",
            "02:00:27 WARN  Row 64: A26-003655 (Dubois, Camille) rejected: date of birth is missing",
            "02:01:12 WARN  Row 190: A26-003702 (Kaya, Emre) rejected: unknown degree programme \"BSC-DATASC\"",
            "02:01:57 INFO  285 rows saved, 2 rejected",
            "02:01:58 INFO  Admissions import finished",
        ],
        "jr-88190": [
            "11:42:30 INFO  Admissions import started by Leena Virtanen",
            "11:42:30 INFO  Reading applicants_20260817.csv",
            "11:42:31 INFO  96 rows read",
            "11:43:08 INFO  96 rows saved, 0 rejected",
            "11:43:09 INFO  Admissions import finished",
        ],
        "jr-88187": [
            "02:00:02 INFO  Admissions import started",
            "02:00:05 ERROR File applicants_20260817.csv not found",
        ],
        "jr-88214": [
            "03:15:00 INFO  Library accounts: sync started",
            "03:18:40 WARN  Account L-55102 (Weber, Lena) has unpaid fees, not renewed",
            "03:21:12 INFO  Library accounts: 11,840 checked, 63 changed",
        ],
        "jr-88201": [
            "03:15:00 INFO  Library accounts: sync started",
            "03:20:55 INFO  Library accounts: 11,802 checked, 17 changed",
        ],
        "jr-88216": [
            "04:30:01 INFO  Timetable export started",
            "04:33:47 INFO  Timetable export finished, 2,318 events",
        ],
        "jr-88202": [
            "04:30:01 INFO  Timetable export started",
            "04:33:20 INFO  Timetable export finished, 2,304 events",
        ],
    };
    return {
        listJobRuns({ job }) {
            return { runs: runs.filter(r => !job || r.job === job) };
        },
        getRunLog({ runId }) {
            if (!logs[runId]) throw new Error("Run not found: " + runId);
            return { runId, text: logs[runId].join("\n") + "\n" };
        },
    };
}
