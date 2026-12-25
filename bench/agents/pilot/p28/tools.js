(now) => {
    const deployments = [
        { id: "dep-3318", service: "checkout-web", version: "5.12.1", commit: "b81f0c2", deployedBy: "ines.moreau", startedAt: "2026-09-16T22:05:40Z", finishedAt: "2026-09-16T22:08:02Z", status: "succeeded" },
        { id: "dep-3317", service: "payments-worker", version: "2.41.0", commit: "4e9a7d1", deployedBy: "rohan.patel", startedAt: "2026-09-16T20:30:12Z", finishedAt: "2026-09-16T20:33:48Z", status: "succeeded" },
        { id: "dep-3311", service: "ledger-api", version: "1.9.4", commit: "c02d55e", deployedBy: "rohan.patel", startedAt: "2026-09-15T13:20:09Z", finishedAt: "2026-09-15T13:22:31Z", status: "succeeded" },
        { id: "dep-3305", service: "payments-worker", version: "2.40.3", commit: "97be310", deployedBy: "kim.larsen", startedAt: "2026-09-14T09:11:27Z", finishedAt: "2026-09-14T09:14:50Z", status: "succeeded" },
        { id: "dep-3298", service: "checkout-web", version: "5.12.0", commit: "1f6ac48", deployedBy: "ines.moreau", startedAt: "2026-09-11T14:02:18Z", finishedAt: "2026-09-11T14:03:05Z", status: "failed" },
        { id: "dep-3290", service: "payments-worker", version: "2.40.2", commit: "d3370fb", deployedBy: "kim.larsen", startedAt: "2026-09-09T08:47:33Z", finishedAt: "2026-09-09T08:51:02Z", status: "succeeded" },
    ];
    const logs = {
        "payments-worker": [
            "2026-09-16T18:02:11Z INFO [capture] Captured order 480912",
            "2026-09-16T18:20:45Z INFO [webhook] Event 7710234 processed",
            "2026-09-16T18:41:03Z INFO [refund] Refund 55108 completed",
            "2026-09-16T19:12:38Z ERROR [capture] Card processor timed out after 30004 ms (order 480977)",
            "    at CaptureJob.run (/app/jobs/capture:88)",
            "2026-09-16T19:12:52Z INFO [capture] Captured order 480977",
            "2026-09-16T19:47:20Z INFO [webhook] Event 7710391 processed",
            "2026-09-16T20:05:09Z WARN [ledger] Queue length 214, slower than usual",
            "2026-09-16T20:21:33Z INFO [capture] Captured order 481033",
            "2026-09-16T20:30:14Z INFO [main] Shutting down, finishing 3 running jobs",
            "2026-09-16T20:30:58Z INFO [main] Stopped",
            "2026-09-16T20:33:40Z INFO [main] payments-worker 2.41.0 started with 8 job threads",
            "2026-09-16T20:36:02Z INFO [capture] Captured order 481058",
            "2026-09-16T20:41:17Z ERROR [webhook] Could not verify signature for event 7710502",
            "    at verifySignature (/app/webhooks/verify:41)",
            "    at WebhookJob.run (/app/jobs/webhook:27)",
            "2026-09-16T20:44:50Z INFO [capture] Captured order 481064",
            "2026-09-16T20:52:26Z ERROR [capture] Card processor timed out after 30012 ms (order 481071)",
            "    at CaptureJob.run (/app/jobs/capture:91)",
            "2026-09-16T20:52:41Z INFO [capture] Captured order 481071",
            "2026-09-16T21:03:08Z INFO [refund] Refund 55121 completed",
            "2026-09-16T21:09:55Z ERROR [webhook] Could not verify signature for event 7710547",
            "    at verifySignature (/app/webhooks/verify:41)",
            "    at WebhookJob.run (/app/jobs/webhook:27)",
            "2026-09-16T21:17:31Z ERROR [capture] Card processor timed out after 30007 ms (order 481090)",
            "    at CaptureJob.run (/app/jobs/capture:91)",
            "2026-09-16T21:26:44Z WARN [ledger] Retrying entry 9042217, attempt 2",
            "2026-09-16T21:26:49Z WARN [ledger] Retrying entry 9042217, attempt 3",
            "2026-09-16T21:26:57Z ERROR [ledger] Deadlock while writing entry 9042217, gave up after 3 attempts",
            "    at LedgerWriter.commit (/app/ledger/writer:132)",
            "2026-09-16T21:40:12Z ERROR [refund] Refund 55126 rejected: amount 14900 exceeds captured amount 12900",
            "2026-09-16T21:58:03Z INFO [capture] Captured order 481112",
            "2026-09-16T22:06:19Z ERROR [capture] Card processor timed out after 30021 ms (order 481119)",
            "    at CaptureJob.run (/app/jobs/capture:91)",
            "2026-09-16T22:06:33Z ERROR [capture] Card processor timed out after 30009 ms (order 481120)",
            "    at CaptureJob.run (/app/jobs/capture:91)",
            "2026-09-16T22:31:47Z ERROR [webhook] Could not verify signature for event 7710688",
            "    at verifySignature (/app/webhooks/verify:41)",
            "    at WebhookJob.run (/app/jobs/webhook:27)",
            "2026-09-16T22:49:25Z INFO [webhook] Event 7710701 processed",
            "2026-09-16T23:04:58Z ERROR [capture] Currency missing for order 481136",
            "    at CaptureJob.prepare (/app/jobs/capture:52)",
            "2026-09-16T23:15:36Z INFO [capture] Captured order 481141",
            "2026-09-16T23:38:14Z ERROR [capture] Card processor timed out after 30015 ms (order 481150)",
            "    at CaptureJob.run (/app/jobs/capture:91)",
            "2026-09-17T00:00:05Z INFO [main] Daily summary started",
            "2026-09-17T00:01:22Z INFO [main] Daily summary finished, 1284 payments",
            "2026-09-17T00:27:41Z ERROR [webhook] Could not verify signature for event 7710815",
            "    at verifySignature (/app/webhooks/verify:41)",
            "    at WebhookJob.run (/app/jobs/webhook:27)",
            "2026-09-17T00:55:09Z WARN [ledger] Retrying entry 9042390, attempt 2",
            "2026-09-17T00:55:15Z WARN [ledger] Retrying entry 9042390, attempt 3",
            "2026-09-17T00:55:23Z ERROR [ledger] Deadlock while writing entry 9042390, gave up after 3 attempts",
            "    at LedgerWriter.commit (/app/ledger/writer:132)",
            "2026-09-17T01:12:50Z ERROR [refund] Refund 55140 rejected: amount 5900 exceeds captured amount 4900",
            "2026-09-17T01:48:37Z ERROR [capture] Card processor timed out after 30003 ms (order 481177)",
            "    at CaptureJob.run (/app/jobs/capture:91)",
            "2026-09-17T02:20:16Z INFO [capture] Captured order 481181",
            "2026-09-17T02:33:02Z ERROR [webhook] Could not verify signature for event 7710877",
            "    at verifySignature (/app/webhooks/verify:41)",
            "    at WebhookJob.run (/app/jobs/webhook:27)",
            "2026-09-17T03:05:44Z ERROR [capture] Card processor timed out after 30018 ms (order 481189)",
            "    at CaptureJob.run (/app/jobs/capture:91)",
            "2026-09-17T03:41:28Z ERROR [refund] Refund 55143 rejected: amount 23800 exceeds captured amount 11900",
            "2026-09-17T04:10:07Z WARN [ledger] Retrying entry 9042533, attempt 2",
            "2026-09-17T04:10:13Z WARN [ledger] Retrying entry 9042533, attempt 3",
            "2026-09-17T04:10:21Z ERROR [ledger] Deadlock while writing entry 9042533, gave up after 3 attempts",
            "    at LedgerWriter.commit (/app/ledger/writer:132)",
            "2026-09-17T04:36:59Z ERROR [capture] Currency missing for order 481203",
            "    at CaptureJob.prepare (/app/jobs/capture:52)",
            "2026-09-17T05:02:30Z ERROR [capture] Card processor timed out after 30011 ms (order 481207)",
            "    at CaptureJob.run (/app/jobs/capture:91)",
            "2026-09-17T05:19:48Z INFO [capture] Captured order 481210",
            "2026-09-17T05:44:11Z ERROR [webhook] Could not verify signature for event 7710990",
            "    at verifySignature (/app/webhooks/verify:41)",
            "    at WebhookJob.run (/app/jobs/webhook:27)",
            "2026-09-17T06:07:35Z ERROR [refund] Refund 55151 rejected: amount 7900 exceeds captured amount 3950",
            "2026-09-17T06:21:04Z ERROR [capture] Card processor timed out after 30026 ms (order 481222)",
            "    at CaptureJob.run (/app/jobs/capture:91)",
            "2026-09-17T06:40:52Z INFO [webhook] Event 7711034 processed",
        ],
        "checkout-web": [
            "2026-09-16T19:30:02Z INFO [http] 1893 requests in the last hour",
            "2026-09-16T22:07:51Z INFO [main] checkout-web 5.12.1 started",
            "2026-09-16T23:30:02Z INFO [http] 1207 requests in the last hour",
            "2026-09-17T03:18:26Z WARN [http] Slow answer for /cart, 2140 ms",
        ],
        "ledger-api": [
            "2026-09-16T21:26:57Z WARN [db] Deadlock on table entries, transaction rolled back",
            "2026-09-17T00:55:23Z WARN [db] Deadlock on table entries, transaction rolled back",
            "2026-09-17T04:10:21Z WARN [db] Deadlock on table entries, transaction rolled back",
        ],
    };
    return {
        listDeployments({ service }) {
            return { deployments: deployments.filter(d => !service || d.service === service) };
        },
        getLogLines({ service, from, to, cursor }) {
            const all = logs[service];
            if (!all) throw new Error("Unknown service: " + service);
            const found = [];
            let time = "";
            for (const line of all) {
                if (line[0] !== " ") time = line.slice(0, 19);
                if (from && time < from.slice(0, 19)) continue;
                if (to && time >= to.slice(0, 19)) continue;
                found.push(line);
            }
            const start = cursor ? Number(cursor) : 0;
            const next = start + 50;
            return { lines: found.slice(start, next), nextCursor: next < found.length ? String(next) : null };
        },
    };
}
