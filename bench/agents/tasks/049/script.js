const TODAY = "2026-06-30";

const listAll = async (status) => {
  const items = [];
  let page = 1;
  while (page !== null) {
    const result = await tools.listReceivables({ status, page });
    items.push(...result.items);
    page = result.nextPage;
  }
  return items;
};

// Paid and written-off documents are no longer receivables.
const lists = await Promise.all([listAll("open"), listAll("partly_paid")]);
const documents = [...new Map(lists.flat().map((d) => [d.documentNumber, d])).values()];
const invoices = documents.filter((d) => d.type === "invoice" && d.openAmount !== 0);
const creditNotes = documents.filter((d) => d.type === "credit_note");

const daysOverdue = (dueDate) =>
  Math.round((new Date(`${TODAY}T00:00:00Z`) - new Date(`${dueDate.slice(0, 10)}T00:00:00Z`)) / 86400000);

const buckets = [
  { label: "Not yet due", fits: (days) => days <= 0 },
  { label: "1-30 days overdue", fits: (days) => days >= 1 && days <= 30 },
  { label: "31-60 days overdue", fits: (days) => days >= 31 && days <= 60 },
  { label: "61-90 days overdue", fits: (days) => days >= 61 && days <= 90 },
  { label: "More than 90 days overdue", fits: (days) => days > 90 },
];

// Sums in cents, so that no rounding errors add up.
const summarise = (label, list) => ({
  label,
  invoices: list.length,
  openAmountEuros: list.reduce((sum, d) => sum + Math.round(d.openAmount * 100), 0) / 100,
});

const withDueDate = invoices.filter((d) => d.dueDate !== null);
const withoutDueDate = invoices.filter((d) => d.dueDate === null);

return {
  asOf: TODAY,
  aging: buckets.map(({ label, fits }) =>
    summarise(label, withDueDate.filter((d) => fits(daysOverdue(d.dueDate))))
  ),
  total: summarise("Total", invoices),
  ...(withoutDueDate.length > 0
    ? {
        invoicesWithoutDueDate: {
          ...summarise("No due date, only in the total", withoutDueDate),
          documentNumbers: withoutDueDate.map((d) => d.documentNumber),
        },
      }
    : {}),
  openCreditNotesLeftOut: creditNotes.length,
};
