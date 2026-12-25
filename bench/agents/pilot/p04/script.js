const from = "2026-02-01";
const to = "2026-02-28";

const [{ clients }, { projects }, { expenses }] = await Promise.all([
  tools.listClients({}),
  tools.listProjects({}),
  tools.listExpenses({ from, to }),
]);
const entries = [];
let page = 1;
while (page) {
  const result = await tools.listTimeEntries({ from, to, page });
  entries.push(...result.entries);
  page = result.nextPage;
}

const sum = (numbers) => numbers.reduce((a, b) => a + b, 0);
const duration = (minutes) => {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
};

// Work out every invoice first and save only after that. All amounts are in pence until they go into a line.
const invoices = [];
const nothingToBill = [];
const notSaved = [];
for (const client of clients) {
  const ownProjects = projects.filter((p) => p.clientId === client.id);
  const ids = new Set(ownProjects.map((p) => p.id));
  const ownEntries = entries.filter((e) => ids.has(e.projectId));
  const ownExpenses = expenses.filter((e) => ids.has(e.projectId));
  if (!ownEntries.length && !ownExpenses.length) continue;

  const billable = ownProjects
    .map((project) => ({
      project,
      minutes: sum(ownEntries.filter((e) => e.billable && e.projectId === project.id).map((e) => e.minutes)),
    }))
    .filter((b) => b.minutes > 0);
  const withoutRate = billable.filter((b) => b.project.hourlyRate === null);
  if (withoutRate.length) {
    notSaved.push({
      client: client.name,
      reason: `No hourly rate for ${withoutRate.map((b) => b.project.name).join(", ")}`,
    });
    continue;
  }

  const hourLines = billable.map(({ project, minutes }) => ({
    description: `${project.name}: ${duration(minutes)} at £${project.hourlyRate.toFixed(2)} per hour`,
    pence: Math.round((minutes * Math.round(project.hourlyRate * 100)) / 60),
  }));
  const billableMinutes = sum(billable.map((b) => b.minutes));
  const discount = billableMinutes > 40 * 60 ? Math.round(sum(hourLines.map((l) => l.pence)) / 20) : 0;
  const expenseLines = ownExpenses
    .filter((e) => e.passOn)
    .map((e) => ({ description: `Expense: ${e.description} (${e.date})`, pence: Math.round(e.amount * 100) }));

  const lines = [
    ...hourLines,
    ...(discount ? [{ description: "5% discount on hours", pence: -discount }] : []),
    ...expenseLines,
  ];
  if (!lines.length) {
    nothingToBill.push(client.name);
    continue;
  }
  invoices.push({
    client,
    billableMinutes,
    discount,
    input: {
      clientId: client.id,
      periodFrom: from,
      periodTo: to,
      lines: lines.map((l) => ({ description: l.description, amount: l.pence / 100 })),
      vatPercent: client.country === "GB" ? 20 : 0,
    },
  });
}
invoices.sort((a, b) => a.client.name.localeCompare(b.client.name));

const table = [];
for (const { client, billableMinutes, discount, input } of invoices) {
  try {
    const draft = await tools.createInvoiceDraft(input);
    table.push({
      client: client.name,
      country: client.country,
      billableHours: Math.round((billableMinutes / 60) * 100) / 100,
      discount: discount / 100,
      net: draft.net,
      vatPercent: draft.vatPercent,
      vat: draft.vat,
      total: draft.total,
      draftId: draft.id,
    });
  } catch (error) {
    notSaved.push({ client: client.name, reason: error.message });
  }
}

const grand = (field) => sum(table.map((row) => Math.round(row[field] * 100))) / 100;
return {
  period: `${from} to ${to}`,
  table,
  grandTotal: { net: grand("net"), vat: grand("vat"), total: grand("total") },
  workedForButNothingToBill: nothingToBill,
  notSaved,
};
