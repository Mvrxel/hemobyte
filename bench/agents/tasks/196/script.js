const { runs } = await tools.listJobRuns({ job: "admissions-import" });

// Last night: everything that started since yesterday evening
const lastNight = runs
  .filter((r) => Date.parse(r.startedAt) >= Date.parse("2026-08-19T18:00:00Z"))
  .sort((a, b) => Date.parse(b.startedAt) - Date.parse(a.startedAt));

// Prefer the scheduled run that got to the end, then a run that somebody started by hand, then a failed one
const gotToTheEnd = lastNight.filter((r) => r.status === "completed" || r.status === "completed_with_warnings");
const run =
  gotToTheEnd.find((r) => r.startedBy === "schedule") ??
  gotToTheEnd[0] ??
  lastNight.find((r) => r.status === "failed");
if (!run) {
  return { problem: "There is no finished admissions import from last night.", latestRuns: runs.slice(0, 5) };
}

const { text } = await tools.getRunLog({ runId: run.id });
const lines = text.split(/\r?\n/).filter((line) => line.trim() !== "");

const pattern = /^\S+\s+\S+\s+Row\s+\d+:\s+(\S+)\s+\((.*?)\)\s+rejected:\s*(.*)$/i;
const rejected = [];
const otherLinesAboutRejections = [];
const seen = new Set();
for (const line of lines) {
  const match = line.trim().match(pattern);
  if (!match) {
    if (/reject/i.test(line)) otherLinesAboutRejections.push(line);
    continue;
  }
  const [, applicationNumber, logName, reason] = match;
  const comma = logName.indexOf(",");
  const name = comma === -1
    ? logName.trim()
    : `${logName.slice(comma + 1).trim()} ${logName.slice(0, comma).trim()}`.trim();
  const key = JSON.stringify([applicationNumber, name, reason.trim()]);
  if (seen.has(key)) continue;
  seen.add(key);
  rejected.push({ applicationNumber, name, reason: reason.trim() });
}
rejected.sort((a, b) => a.applicationNumber.localeCompare(b.applicationNumber, "en", { numeric: true }));

// Anything else the log says about the same applications, such as a later successful attempt
const numbers = new Set(rejected.map((r) => r.applicationNumber));
const otherLinesAboutTheseApplicants = lines.filter(
  (line) => !pattern.test(line.trim()) && [...numbers].some((n) => line.includes(n)),
);

return {
  run,
  otherRunsLastNight: lastNight.filter((r) => r.id !== run.id),
  rejectedApplicants: numbers.size,
  rejected,
  otherLinesAboutRejections,
  otherLinesAboutTheseApplicants,
};
