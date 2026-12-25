const MONTH = "2026-02";
const euros = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
const tagKey = (tag) => (tag ?? "").trim().toLowerCase();

// Archived projects are included on purpose: their websites can still be online and cost money.
const [{ clients }, { projects }, bill] = await Promise.all([
  tools.listClients({}),
  tools.listProjects({}),
  tools.getHostingBill({ month: MONTH }),
]);

const clientIds = new Set(clients.map((c) => c.id));
const projectByTag = new Map();
for (const project of projects) {
  if (tagKey(project.tag)) projectByTag.set(tagKey(project.tag), project);
}

const costByClient = new Map(); // clientId -> Map(projectId -> { project, cost })
let ownCost = 0;
const unknownTags = new Map();

for (const line of bill.lines) {
  const key = tagKey(line.projectTag);
  if (!key) {
    ownCost += line.amount;
    continue;
  }
  const project = projectByTag.get(key);
  if (!project || !clientIds.has(project.clientId)) {
    const entry = unknownTags.get(key) ?? { tag: line.projectTag, project: project?.name ?? null, cost: 0 };
    entry.cost += line.amount;
    unknownTags.set(key, entry);
    continue;
  }
  if (!costByClient.has(project.clientId)) costByClient.set(project.clientId, new Map());
  const perProject = costByClient.get(project.clientId);
  const entry = perProject.get(project.id) ?? { project, cost: 0 };
  entry.cost += line.amount; // credits are negative and lower the cost
  perProject.set(project.id, entry);
}

const rows = [];
const neitherPayNorCost = [];

for (const client of clients) {
  const fee = client.hostingFee;
  const pays = euros(fee ? (fee.per === "year" ? fee.amount / 12 : fee.amount) : 0);
  const perProject = [...(costByClient.get(client.id)?.values() ?? [])];
  const costs = euros(perProject.reduce((sum, p) => sum + p.cost, 0));

  if (pays === 0 && perProject.length === 0) {
    neitherPayNorCost.push(client.name);
    continue;
  }

  const row = {
    client: client.name,
    pays,
    costs,
    difference: euros(pays - costs),
    agreedFee: fee ? `${fee.amount} per ${fee.per}` : null,
    projects: perProject
      .sort((a, b) => b.cost - a.cost)
      .map((p) => ({ name: p.project.name, status: p.project.status, cost: euros(p.cost) })),
  };
  // Somebody who only just became a client may not have had a full month in February.
  if (client.clientSince.slice(0, 7) >= MONTH) row.clientSince = client.clientSince;
  rows.push(row);
}

rows.sort((a, b) => a.difference - b.difference || a.client.localeCompare(b.client));

const losing = rows.filter((r) => r.difference < 0);
const linesTotal = euros(bill.lines.reduce((sum, l) => sum + l.amount, 0));

return {
  month: bill.month,
  invoiceNumber: bill.invoiceNumber,
  note: "Euros per month without VAT; difference = pays - costs",
  clients: rows,
  payLessThanTheyCost: {
    count: losing.length,
    shortfall: euros(losing.reduce((sum, r) => sum + r.difference, 0)),
  },
  totals: {
    clientsPay: euros(rows.reduce((sum, r) => sum + r.pays, 0)),
    clientsCost: euros(rows.reduce((sum, r) => sum + r.costs, 0)),
    ownStuff: euros(ownCost),
    bill: bill.total,
    ...(Math.abs(linesTotal - bill.total) >= 0.01 ? { billLinesAddUpTo: linesTotal } : {}),
  },
  tagsWithoutKnownClient: [...unknownTags.values()].map((t) => ({ ...t, cost: euros(t.cost) })),
  neitherPayNorCost,
};
