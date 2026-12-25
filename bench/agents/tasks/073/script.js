const [invoice, { resources }, { clients }] = await Promise.all([
  tools.getProviderInvoice({ month: "2026-11" }),
  tools.listResources({ includeDeleted: true }), // a server deleted since then can still be on the invoice
  tools.listClients({}),
]);

const resourcesById = new Map(resources.map((r) => [r.id, r]));
const clientsByLabel = new Map(clients.map((c) => [c.label, c]));

const ownCosts = new Map(); // client label -> euros
let sharedCosts = 0;
const unknownLines = [];

for (const line of invoice.lines) {
  const resource = line.resourceId === null ? null : resourcesById.get(line.resourceId);
  if (resource === undefined) {
    unknownLines.push(line);
  } else if (resource === null || resource.clientLabel === null) {
    sharedCosts += line.netAmount;
  } else {
    ownCosts.set(resource.clientLabel, (ownCosts.get(resource.clientLabel) ?? 0) + line.netAmount);
  }
}

// The inner rounding only removes floating point noise, such as 1.00499999999 for 1.005.
const roundCents = (euros) => Math.round(Number((euros * 100).toFixed(6))) / 100;

const sharePerClient = ownCosts.size > 0 ? sharedCosts / ownCosts.size : 0;
const bills = [...ownCosts]
  .map(([label, own]) => ({
    client: clientsByLabel.get(label)?.name ?? `${label} (label without a client in the address book)`,
    ownCosts: roundCents(own),
    sharedPart: roundCents(sharePerClient),
    toBill: roundCents((own + sharePerClient) * 1.15),
  }))
  .sort((a, b) => a.client.localeCompare(b.client));

const sumOfLines = invoice.lines.reduce((sum, line) => sum + line.netAmount, 0);

return {
  invoice: { number: invoice.number, month: invoice.month, netTotal: invoice.netTotal },
  bills,
  totalToBill: roundCents(bills.reduce((sum, b) => sum + b.toBill, 0)),
  sharedCosts: roundCents(sharedCosts),
  clientsSharing: ownCosts.size,
  linesMatchInvoiceTotal: roundCents(sumOfLines) === roundCents(invoice.netTotal),
  linesNotBilledBecauseResourceIsUnknown: unknownLines,
};
