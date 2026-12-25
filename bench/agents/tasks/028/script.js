const sender = "backupcentral@rgh.example";
// Last night: backups that started on 8 June at 17:00 UK time or later.
const nightStart = "2026-06-08T17:00:00";

const summaries = [];
let pageToken = null;
do {
  const result = await tools.searchMessages({
    mailbox: "ops-reports",
    query: sender,
    receivedAfter: "2026-06-08T11:00:00Z",
    ...(pageToken ? { pageToken } : {}),
  });
  summaries.push(...result.messages);
  pageToken = result.nextPageToken;
} while (pageToken);

const messages = await Promise.all(
  summaries
    .filter((summary) => summary.from.toLowerCase().includes(sender))
    .map((summary) => tools.getMessage({ id: summary.id }))
);

function readFields(body) {
  const fields = {};
  for (const line of body.split(/\r?\n/)) {
    const match = line.match(/^\s*([^:]+?)\s*:\s*(.*?)\s*$/);
    if (match && !(match[1].toLowerCase() in fields)) fields[match[1].toLowerCase()] = match[2];
  }
  return fields;
}

// "08/06/2026 22:00:00" becomes "2026-06-08T22:00:00", which can be compared as text.
function toSortableTime(text) {
  const match = (text ?? "").match(/^(\d{2})\/(\d{2})\/(\d{4})\s+(\d{2}:\d{2}:\d{2})/);
  return match ? `${match[3]}-${match[2]}-${match[1]}T${match[4]}` : null;
}

function toGigabytes(text) {
  const match = (text ?? "").match(/^([\d.,]+)\s*(MB|GB|TB)\b/i);
  if (!match) return null;
  const factor = { MB: 0.001, GB: 1, TB: 1000 }[match[2].toUpperCase()];
  return Math.round(Number(match[1].replace(/,/g, "")) * factor * 100) / 100;
}

function toMinutes(text) {
  const match = (text ?? "").match(/^(\d+):(\d{2}):(\d{2})/);
  return match ? Math.round(Number(match[1]) * 60 + Number(match[2]) + Number(match[3]) / 60) : null;
}

const reports = new Map();
const unreadable = [];
const notLastNight = [];

// Oldest first, so that a report sent again replaces the earlier copy.
messages.sort((a, b) => a.receivedAt.localeCompare(b.receivedAt));
for (const message of messages) {
  const fields = readFields(message.body);
  if (!fields.server || !fields.status) {
    unreadable.push({ subject: message.subject, receivedAt: message.receivedAt, text: message.body.slice(0, 500) });
    continue;
  }
  const startedAt = toSortableTime(fields["start time"]);
  const report = {
    server: fields.server,
    status: fields.status,
    sizeGB: toGigabytes(fields["backup size"]),
    minutes: toMinutes(fields.duration),
    ...(fields.status.toLowerCase() === "success" ? {} : { reason: fields.details || "no reason given in the report" }),
    job: fields.job ?? null,
    startedAt,
  };
  if (startedAt !== null && startedAt < nightStart) {
    notLastNight.push(report);
    continue;
  }
  reports.set([fields.server.toLowerCase(), fields.job, startedAt ?? message.id].join("|"), report);
}

const rows = [...reports.values()].sort(
  (a, b) =>
    a.server.localeCompare(b.server, "en", { numeric: true, sensitivity: "base" }) ||
    (a.startedAt ?? "").localeCompare(b.startedAt ?? "")
);

const reportsPerServer = {};
for (const row of rows) reportsPerServer[row.server] = (reportsPerServer[row.server] ?? 0) + 1;

return {
  reportCount: rows.length,
  notClean: rows.filter((row) => row.status.toLowerCase() !== "success").length,
  rows,
  serversWithSeveralReports: Object.keys(reportsPerServer).filter((server) => reportsPerServer[server] > 1),
  notLastNight,
  unreadable,
};
