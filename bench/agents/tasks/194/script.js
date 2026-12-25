const from = "2026-02-01";
const to = "2026-02-28";

const [firstPage, { projects }, { clients }, { contracts }] = await Promise.all([
  tools.listTimeEntries({ from, to, page: 1 }),
  tools.listProjects({}),
  tools.listClients({}),
  tools.listContracts({}),
]);
const otherPages = await Promise.all(
  Array.from({ length: Math.max(0, firstPage.pageCount - 1) }, (_, i) =>
    tools.listTimeEntries({ from, to, page: i + 2 })
  )
);
const entries = [firstPage, ...otherPages].flatMap((p) => p.entries);

const clientIdByProject = new Map(projects.map((p) => [p.id, p.clientId]));
const clientById = new Map(clients.map((c) => [c.id, c]));
const signedContracts = contracts.filter((c) => c.status === "signed");

// YYYY-MM-DD strings compare correctly as text.
const isCovered = (clientId, date) =>
  signedContracts.some(
    (c) =>
      c.clientId === clientId &&
      c.startsOn <= date &&
      (c.endsOn === null || c.endsOn >= date)
  );

const uncovered = new Map();
for (const entry of entries) {
  const clientId = clientIdByProject.get(entry.projectId);
  if (!clientId || isCovered(clientId, entry.date)) continue;
  const sum = uncovered.get(clientId) ?? { minutes: 0, dates: new Set() };
  sum.minutes += entry.minutes;
  sum.dates.add(entry.date);
  uncovered.set(clientId, sum);
}

const toHours = (minutes) => Math.round((minutes / 60) * 100) / 100;
const rows = [...uncovered].sort((a, b) => b[1].minutes - a[1].minutes);

return {
  period: { from, to },
  totalHours: toHours(rows.reduce((total, [, sum]) => total + sum.minutes, 0)),
  clients: rows.map(([clientId, sum]) => {
    const client = clientById.get(clientId);
    const dates = [...sum.dates].sort();
    return {
      client: client?.name ?? clientId,
      hours: toHours(sum.minutes),
      firstUncoveredDay: dates[0],
      lastUncoveredDay: dates[dates.length - 1],
      contactName: client?.contactName ?? null,
      contactEmail: client?.contactEmail ?? null,
    };
  }),
};
