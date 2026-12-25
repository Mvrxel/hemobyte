const now = Date.parse("2026-04-14T08:20:00Z");
const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;
const neededMs = 120 * MINUTE;
const earliest = "07:00";
const latest = "22:00";
const daysToSearch = 14; // jobs are only planned about two weeks ahead

const { timeZone, week, closedOn } = await tools.getOpeningHours({});

// ---- Local time of the practice <-> UTC ----

const formatter = new Intl.DateTimeFormat("en-US", {
  timeZone,
  hourCycle: "h23",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});

function localParts(ms) {
  const parts = {};
  for (const { type, value } of formatter.formatToParts(new Date(ms))) parts[type] = value;
  return parts;
}

function offsetAt(ms) {
  const p = localParts(ms);
  const asUtc = Date.UTC(Number(p.year), Number(p.month) - 1, Number(p.day), Number(p.hour), Number(p.minute), Number(p.second));
  return asUtc - Math.floor(ms / 1000) * 1000;
}

function localToUtc(date, time) {
  const [year, month, day] = date.split("-").map(Number);
  const [hour, minute] = time.split(":").map(Number);
  const wall = Date.UTC(year, month - 1, day, hour, minute);
  const guess = wall - offsetAt(wall);
  return wall - offsetAt(guess);
}

const weekdayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const weekdayOf = (date) => weekdayNames[new Date(`${date}T00:00:00Z`).getUTCDay()];

function formatLocal(ms) {
  const p = localParts(ms);
  const date = `${p.year}-${p.month}-${p.day}`;
  return `${weekdayOf(date)} ${date} ${p.hour}:${p.minute}`;
}

// ---- The days to look at, starting tomorrow ----

const todayParts = localParts(now);
const todayUtcMidnight = Date.UTC(Number(todayParts.year), Number(todayParts.month) - 1, Number(todayParts.day));
const dates = Array.from({ length: daysToSearch }, (_, i) => new Date(todayUtcMidnight + (i + 1) * DAY).toISOString().slice(0, 10));

const toIso = (ms) => new Date(ms).toISOString().replace(".000Z", "Z");
const range = { from: toIso(localToUtc(dates[0], earliest)), to: toIso(localToUtc(dates[dates.length - 1], latest)) };

const [{ runs }, { sessions }] = await Promise.all([tools.listPlannedRuns(range), tools.listRemoteSessions(range)]);

const serverBlocks = [
  ...runs.map((run) => {
    const start = Date.parse(run.startsAt);
    return { start, end: start + run.expectedMinutes * MINUTE, what: `job "${run.jobName}" (usual duration ${run.expectedMinutes} min)` };
  }),
  ...sessions
    .filter((session) => session.status !== "cancelled")
    .map((session) => ({
      start: Date.parse(session.startsAt),
      end: Date.parse(session.endsAt),
      what: `remote session of ${session.bookedBy}${session.purpose ? ` (${session.purpose})` : ""}`,
    })),
];

// ---- Free gaps of at least two hours ----

const gaps = [];
for (const date of dates) {
  const windowStart = localToUtc(date, earliest);
  const windowEnd = localToUtc(date, latest);
  const closure = closedOn.find((day) => day.date.slice(0, 10) === date);

  const openingBlocks = closure
    ? []
    : week
        .filter((day) => day.weekday === weekdayOf(date) && day.opens !== null && day.closes !== null)
        .map((day) => ({ start: localToUtc(date, day.opens), end: localToUtc(date, day.closes), what: `practice open ${day.opens}-${day.closes}` }));

  const blocks = [...openingBlocks, ...serverBlocks]
    .filter((block) => block.end > windowStart && block.start < windowEnd)
    .sort((a, b) => a.start - b.start);

  let freeFrom = windowStart;
  let before = null;
  const addGap = (freeUntil, after) => {
    if (freeUntil - freeFrom < neededMs) return;
    gaps.push({
      startLocal: formatLocal(freeFrom),
      endLocal: formatLocal(freeFrom + neededMs),
      freeUntilLocal: formatLocal(freeUntil),
      startUtc: toIso(freeFrom),
      practice: closure
        ? `closed all day: ${closure.reason}`
        : openingBlocks.length === 0
          ? "closed all day"
          : openingBlocks.map((block) => block.what).join(", "),
      justBefore: before ? `${before.what}, ends ${formatLocal(before.end)}` : null,
      justAfter: after ? `${after.what}, starts ${formatLocal(after.start)}` : null,
    });
  };
  for (const block of blocks) {
    addGap(block.start, block);
    if (block.end > freeFrom) {
      freeFrom = block.end;
      before = block;
    }
  }
  addGap(windowEnd, null);
}

const lastPlannedRun = runs.reduce((last, run) => Math.max(last, Date.parse(run.startsAt)), -Infinity);

return {
  timeZone,
  searched: { firstDay: dates[0], lastDay: dates[dates.length - 1] },
  firstChance: gaps[0] ?? null,
  nextChances: gaps.slice(1, 4),
  // A chance after this moment is not certain, because further jobs may not be planned yet.
  lastPlannedRunStartsLocal: Number.isFinite(lastPlannedRun) ? formatLocal(lastPlannedRun) : null,
};
