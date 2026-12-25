const FROM = "2026-02-01";
const TO = "2026-02-28";

const sum = (numbers) => numbers.reduce((a, b) => a + b, 0);

const { suppliers } = await tools.searchSuppliers({ query: "Norvik Testing" });
if (suppliers.length === 0) {
  const { suppliers: similar } = await tools.searchSuppliers({ query: "Norvik" });
  return { problem: "No supplier called Norvik Testing found", similar: similar.map((s) => s.name) };
}

const invoicesBySupplier = await Promise.all(
  suppliers.map(async (supplier) => {
    const { invoices } = await tools.listInvoices({ supplierId: supplier.id });
    return invoices.map((invoice) => ({ supplier, invoice }));
  })
);
const allInvoices = invoicesBySupplier.flat();

// The invoice for February is the one that bills February, whenever it was issued.
let februaryInvoices = allInvoices.filter(({ invoice }) => invoice.periodStart >= FROM && invoice.periodEnd <= TO);
if (februaryInvoices.length === 0) {
  februaryInvoices = allInvoices.filter(({ invoice }) => invoice.periodStart <= TO && invoice.periodEnd >= FROM);
}
if (februaryInvoices.length === 0) {
  return {
    problem: "No invoice for February 2026 found",
    suppliers: suppliers.map((s) => s.name),
    latestInvoices: allInvoices
      .map(({ supplier, invoice }) => ({
        supplier: supplier.name,
        number: invoice.number,
        periodStart: invoice.periodStart,
        periodEnd: invoice.periodEnd,
        issuedOn: invoice.issuedOn,
        net: invoice.net,
      }))
      .sort((a, b) => b.issuedOn.localeCompare(a.issuedOn))
      .slice(0, 5),
  };
}

async function listAllEntries(personId) {
  const all = [];
  let page = 1;
  while (page !== null) {
    const result = await tools.listTimeEntries({ from: FROM, to: TO, personId, page });
    all.push(...result.entries);
    page = result.nextPage;
  }
  return all;
}

const { projects } = await tools.listProjects({});
const projectById = new Map(projects.map((p) => [p.id, p]));

const supplierIds = [...new Set(februaryInvoices.map(({ supplier }) => supplier.id))];
const entriesBySupplier = new Map(
  await Promise.all(
    supplierIds.map(async (supplierId) => {
      const { contractors } = await tools.listContractors({ supplierId });
      const entries = (await Promise.all(contractors.map((c) => listAllEntries(c.id)))).flat();
      return [supplierId, entries];
    })
  )
);

function splitInvoice({ supplier, invoice }) {
  const entries = entriesBySupplier.get(supplier.id);
  const hoursByProject = new Map();
  for (const entry of entries) {
    if (entry.status !== "approved") continue;
    hoursByProject.set(entry.projectId, (hoursByProject.get(entry.projectId) ?? 0) + entry.hours);
  }

  const totalHours = sum([...hoursByProject.values()]);
  const netCents = Math.round(invoice.net * 100);
  const rows = [...hoursByProject]
    .filter(([, hours]) => hours > 0)
    .map(([projectId, hours]) => ({
      project: projectById.get(projectId)?.name ?? projectId,
      costCentre: projectById.get(projectId)?.costCentre ?? null,
      hours,
      cents: Math.round((netCents * hours) / totalHours),
    }))
    .sort((a, b) => b.hours - a.hours || a.project.localeCompare(b.project));

  const differenceCents = rows.length > 0 ? netCents - sum(rows.map((r) => r.cents)) : 0;
  if (differenceCents !== 0) rows[0].cents += differenceCents;
  const roundingDifference = differenceCents !== 0 ? { project: rows[0].project, amount: differenceCents / 100 } : null;

  rows.sort((a, b) => b.cents - a.cents || b.hours - a.hours);

  return {
    supplier: supplier.name,
    invoice: {
      number: invoice.number,
      periodStart: invoice.periodStart,
      periodEnd: invoice.periodEnd,
      issuedOn: invoice.issuedOn,
      status: invoice.status,
      net: invoice.net,
    },
    rows: rows.map(({ cents, ...row }) => ({ ...row, amount: cents / 100 })),
    totalHours,
    totalAmount: sum(rows.map((r) => r.cents)) / 100,
    roundingDifference,
    hoursStillAwaitingApproval: sum(entries.filter((e) => e.status === "submitted").map((e) => e.hours)),
    problem: rows.length === 0 ? "No approved hours in February, so the invoice could not be split" : null,
  };
}

// Normally one invoice. If there are several for February, each one is split separately.
return { splits: februaryInvoices.map(splitInvoice) };
