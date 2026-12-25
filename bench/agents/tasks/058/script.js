const HOUR = 60 * 60 * 1000;
const DURATION = 3 * HOUR;
const COPENHAGEN_OFFSET = 2 * HOUR; // summer time until 25 October 2026

const { items } = await tools.findConfigurationItems({ query: "payroll" });
let clusters = items.filter((i) => i.class === "database_cluster" && i.environment === "production");
if (clusters.length > 1) {
  const byName = clusters.filter((i) => /payroll/i.test(i.name));
  if (byName.length) clusters = byName;
}
if (clusters.length !== 1) {
  return {
    problem: "Could not tell which item is the payroll database cluster",
    candidates: (clusters.length ? clusters : items).map((i) => ({
      name: i.name,
      description: i.description,
      class: i.class,
      environment: i.environment,
    })),
  };
}
const cluster = clusters[0];

// The nights that begin on Monday 12 to Friday 16 October, 20:00 to 06:00 in Copenhagen.
const nights = [12, 13, 14, 15, 16].map((day) => {
  const start = Date.UTC(2026, 9, day, 20) - COPENHAGEN_OFFSET;
  return { start, end: start + 10 * HOUR };
});
const toIso = (ms) => new Date(ms).toISOString().replace(".000Z", "Z");
const from = toIso(nights[0].start);
const to = toIso(nights[nights.length - 1].end);

const [{ runs }, { changes }, { freezes }] = await Promise.all([
  tools.listScheduledRuns({ ciId: cluster.id, from, to }),
  tools.listChanges({ from, to, ciId: cluster.id }),
  tools.listChangeFreezes({ from, to }),
]);

const area = cluster.businessArea.toLowerCase();
const blockers = [
  ...runs.map((r) => ({
    type: "batch job",
    name: r.jobName,
    canBeMoved: r.canBeMoved,
    start: Date.parse(r.start),
    end: Date.parse(r.end),
  })),
  ...changes
    .filter((c) => c.status === "approved" || c.status === "in_progress")
    .map((c) => ({
      type: `change (${c.status})`,
      name: `${c.number} ${c.title}`,
      start: Date.parse(c.plannedStart),
      end: Date.parse(c.plannedEnd),
    })),
  ...freezes
    .filter((f) => f.businessAreas.some((a) => ["all", area].includes(a.toLowerCase())))
    .map((f) => ({ type: "change freeze", name: f.name, start: Date.parse(f.start), end: Date.parse(f.end) })),
].sort((a, b) => a.start - b.start);

const weekdays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const local = (ms) => {
  const d = new Date(ms + COPENHAGEN_OFFSET);
  return `${weekdays[d.getUTCDay()]} ${d.toISOString().slice(0, 16).replace("T", " ")}`;
};

const earliestStart = (night) => {
  let start = night.start;
  for (const b of blockers) {
    if (b.end <= start) continue;
    if (b.start - start >= DURATION) break;
    start = b.end;
  }
  return start + DURATION <= night.end ? start : null;
};

const overview = nights.map((night) => {
  const start = earliestStart(night);
  return {
    night: `${local(night.start)} to ${local(night.end)}`,
    earliestStart: start === null ? null : local(start),
    end: start === null ? null : local(start + DURATION),
    // Not approved yet, so these do not block the time.
    requestedChangesAtThatTime:
      start === null
        ? []
        : changes
            .filter(
              (c) =>
                c.status === "requested" &&
                Date.parse(c.plannedStart) < start + DURATION &&
                Date.parse(c.plannedEnd) > start
            )
            .map((c) => `${c.number} ${c.title}`),
    blockers: blockers
      .filter((b) => b.start < night.end && b.end > night.start)
      .map((b) => ({ ...b, start: local(b.start), end: local(b.end) })),
  };
});
const possible = overview.filter((n) => n.earliestStart !== null);
const option = (n) =>
  n ? { start: n.earliestStart, end: n.end, requestedChangesAtThatTime: n.requestedChangesAtThatTime } : null;

return {
  cluster: { name: cluster.name, description: cluster.description, businessArea: cluster.businessArea },
  allTimesIn: "Copenhagen local time",
  earliest: option(possible[0]),
  fallbackOnLaterNight: option(possible[1]),
  nights: overview,
};
