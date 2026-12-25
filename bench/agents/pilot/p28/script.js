const SERVICE = "payments-worker";
const NIGHT_START = "2026-09-16T16:00:00Z";
const NIGHT_END = "2026-09-17T05:00:00Z";

const { deployments } = await tools.listDeployments({ service: SERVICE });
if (deployments.length === 0) return { error: `No deployments found for ${SERVICE}` };

// Newest first. A deployment from this morning is not the one from last night.
const lastNight = deployments.filter((d) => {
  const startedAt = Date.parse(d.startedAt);
  return startedAt >= Date.parse(NIGHT_START) && startedAt < Date.parse(NIGHT_END);
});
const deploy = lastNight.find((d) => d.status === "succeeded") ?? lastNight[0] ?? deployments[0];
const from = new Date(deploy.startedAt).toISOString().replace(/\.\d+Z$/, "Z");

const errors = new Map();
let errorCount = 0;
let firstLogLineAt = null;
let lastLogLineAt = null;
let cursor;
do {
  const result = await tools.getLogLines({ service: SERVICE, from, ...(cursor ? { cursor } : {}) });
  for (const line of result.lines) {
    // Lines of a stack trace start with spaces and do not match.
    const match = /^(\d\S*)\s+([A-Z]+)\s+(?:\[([^\]]*)\]\s*)?(.*)$/.exec(line);
    if (!match) continue;
    const [, time, level, component = null, message] = match;
    firstLogLineAt ??= time;
    lastLogLineAt = time;
    if (level !== "ERROR") continue;

    errorCount += 1;
    const pattern = message.trim().replace(/\d+(?:[.,]\d+)*/g, "#");
    const key = JSON.stringify([component, pattern]);
    const known = errors.get(key);
    if (known) {
      known.count += 1;
      known.lastAt = time;
    } else {
      errors.set(key, { component, error: pattern, count: 1, firstAt: time, lastAt: time, firstMessage: message.trim() });
    }
  }
  cursor = result.nextCursor;
} while (cursor);

const summarize = (d) => ({
  version: d.version,
  status: d.status,
  deployedBy: d.deployedBy,
  startedAt: d.startedAt,
  finishedAt: d.finishedAt,
});

return {
  deploy: summarize(deploy),
  deployWasLastNight: lastNight.includes(deploy),
  otherDeploysSinceYesterdayEvening: deployments
    .filter((d) => d !== deploy && Date.parse(d.startedAt) >= Date.parse(NIGHT_START))
    .map(summarize),
  firstLogLineAt,
  lastLogLineAt,
  errorCount,
  errors: [...errors.values()].sort(
    (a, b) => b.count - a.count || Date.parse(a.firstAt) - Date.parse(b.firstAt)
  ),
};
