const from = "2026-11-01T00:00:00Z";
const to = "2026-12-01T00:00:00Z";
const monthStart = Date.parse(from);
const monthEnd = Date.parse(to);
const monthMs = monthEnd - monthStart;

const { services } = await tools.findServices({ query: "baggage" });
let matches = services.filter((s) => /^\s*baggage[\s-]*handling(\s+system)?\s*$/i.test(s.name));
if (matches.length === 0) matches = services.filter((s) => /baggage[\s-]*handling/i.test(s.name));
if (matches.length === 0) matches = services;
if (matches.length === 0) {
  const all = await tools.findServices({});
  return { problem: "No service with 'baggage' in its name", allServices: all.services.map((s) => s.name) };
}

// The part of an event that lies in November. An event that is still going on lasted until the end of the month.
const clip = (event) => [
  Math.max(Date.parse(event.startedAt), monthStart),
  Math.min(event.endedAt === null ? monthEnd : Date.parse(event.endedAt), monthEnd),
];

const merge = (periods) => {
  const merged = [];
  for (const [start, end] of periods.filter(([s, e]) => e > s).sort((a, b) => a[0] - b[0])) {
    const last = merged[merged.length - 1];
    if (last && start <= last[1]) last[1] = Math.max(last[1], end);
    else merged.push([start, end]);
  }
  return merged;
};

const total = (periods) => periods.reduce((sum, [start, end]) => sum + end - start, 0);

const overlap = (a, b) => {
  let ms = 0;
  for (const [s1, e1] of a) {
    for (const [s2, e2] of b) ms += Math.max(0, Math.min(e1, e2) - Math.max(s1, s2));
  }
  return ms;
};

const duration = (ms) => {
  const seconds = Math.round(ms / 1000);
  const rest = seconds % 60;
  return `${Math.floor(seconds / 3600)} h ${Math.floor((seconds % 3600) / 60)} min${rest ? ` ${rest} s` : ""}`;
};

const rate = (downMs) => {
  const percent = ((monthMs - downMs) / monthMs) * 100;
  return {
    downtime: duration(downMs),
    availabilityPercent: percent.toFixed(2),
    availabilityUnrounded: percent.toFixed(5),
    // Compared without rounding: at most 0.5% of the month may be downtime.
    atLeast99_5: downMs * 1000 <= monthMs * 5,
  };
};

const reports = await Promise.all(
  matches.map(async (service) => {
    const { events } = await tools.listServiceEvents({ serviceId: service.id, from, to });
    const inNovember = events.filter((e) => {
      const [start, end] = clip(e);
      return end > start;
    });
    const counted = inNovember.filter((e) => e.kind === "incident" && e.impact === "down");
    const outages = merge(counted.map(clip));
    const maintenance = merge(inNovember.filter((e) => e.kind === "maintenance").map(clip));
    const downMs = total(outages);
    const duringMaintenanceMs = overlap(outages, maintenance);

    return {
      service: service.name,
      supplier: service.supplier,
      ...rate(downMs),
      countedOutages: counted.map((e) => {
        const [start, end] = clip(e);
        return {
          number: e.number,
          title: e.title,
          startedAt: e.startedAt,
          endedAt: e.endedAt,
          timeInNovember: duration(end - start),
          cause: e.cause,
        };
      }),
      overlapCountedOnce: duration(total(counted.map(clip)) - downMs),
      notCounted: inNovember
        .filter((e) => !counted.includes(e))
        .map((e) => ({
          number: e.number,
          title: e.title,
          kind: e.kind,
          impact: e.impact,
          startedAt: e.startedAt,
          endedAt: e.endedAt,
        })),
      // Unplanned outages that ran at the same time as planned maintenance are included in the downtime above.
      outageDuringPlannedMaintenance:
        duringMaintenanceMs > 0
          ? { time: duration(duringMaintenanceMs), resultWithoutThatTime: rate(downMs - duringMaintenanceMs) }
          : null,
    };
  }),
);

return {
  month: "November 2026 (UTC)",
  hoursInMonth: monthMs / 3600000,
  downtimeAllowedAt99_5: duration(monthMs * 0.005),
  reports,
  otherServicesWithBaggageInName: services.filter((s) => !matches.includes(s)).map((s) => s.name),
};
