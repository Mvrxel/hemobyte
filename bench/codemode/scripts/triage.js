async ({ project }) => {
  // Go through all open tickets, find duplicates and stale ones, then update them
  const results = { checked: 0, duplicates: [], stale: [], assigned: {} };
  const seen = new Map();
  let page = 1;

  while (true) {
    const { tickets, hasMore } = await listTickets({ project, status: "open", page, perPage: 25 });
    for (const ticket of tickets) {
      results.checked++;
      const normalized = ticket.title.toLowerCase().replace(/[^a-z0-9 ]/g, "").replace(/\s+/g, " ").trim();
      if (seen.has(normalized)) {
        results.duplicates.push({ id: ticket.id, of: seen.get(normalized) });
        continue;
      }
      seen.set(normalized, ticket.id);
      const ageInDays = Math.floor((Date.parse("2026-12-20T00:00:00Z") - Date.parse(ticket.updatedAt)) / 86400000);
      if (ageInDays > 60) results.stale.push({ id: ticket.id, ageInDays });
      const area = ticket.labels.find((l) => l.startsWith("area:"))?.slice(5) ?? "unknown";
      (results.assigned[area] ??= []).push(ticket.id);
    }
    if (!hasMore) break;
    page++;
  }

  for (const { id, of } of results.duplicates) {
    try {
      await closeTicket({ id, reason: "duplicate", comment: `Duplicate of ${of}` });
    } catch (error) {
      results.failed = [...(results.failed ?? []), `${id}: ${error.message}`];
    }
  }
  await Promise.all(results.stale.slice(0, 5).map(({ id }) => addLabel({ id, label: "stale" })));

  return { ...results, assigned: Object.fromEntries(Object.entries(results.assigned).map(([k, v]) => [k, v.length])) };
}
