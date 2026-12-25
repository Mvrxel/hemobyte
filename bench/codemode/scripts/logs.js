async ({ service, hours }) => {
  // The log tool returns text: one JSON object per line. Parse it and find what is failing.
  const pages = [];
  let cursor = null;
  do {
    const page = await queryLogs({ service, hours, cursor });
    pages.push(page.text);
    cursor = page.nextCursor;
  } while (cursor);

  const entries = pages
    .join("\n")
    .split("\n")
    .filter((line) => line.trim().length > 0)
    .map((line) => {
      try {
        return JSON.parse(line);
      } catch {
        return null;
      }
    })
    .filter(Boolean);

  const errors = entries.filter((e) => e.level === "error");
  const groups = new Map();
  for (const entry of errors) {
    // Replace ids and numbers so that similar messages fall into one group
    const key = entry.message.replace(/[0-9a-f]{8}/g, "<id>").replace(/\d+/g, "<n>");
    const group = groups.get(key) ?? { message: key, count: 0, hosts: new Set(), first: entry.time, last: entry.time };
    group.count++;
    group.hosts.add(entry.host);
    if (entry.time < group.first) group.first = entry.time;
    if (entry.time > group.last) group.last = entry.time;
    groups.set(key, group);
  }

  const slow = entries.filter((e) => e.durationMs > 900).map((e) => e.durationMs).sort((a, b) => a - b);
  const p95 = slow.length ? slow[Math.floor(slow.length * 0.95)] : null;
  const top = [...groups.values()]
    .sort((a, b) => b.count - a.count || a.message.localeCompare(b.message))
    .slice(0, 5)
    .map((g) => ({ ...g, hosts: [...g.hosts].sort() }));

  return { service, lines: entries.length, errors: errors.length, errorRate: `${((errors.length / entries.length) * 100).toFixed(1)}%`, p95, top };
}
