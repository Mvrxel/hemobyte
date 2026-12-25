async ({ quarter }) => {
  // Download the invoice export, total it per customer and upload a CSV summary
  const { content } = await downloadFile({ path: `exports/invoices-${quarter}.csv` });
  const [header, ...lines] = content.trim().split(/\r?\n/);
  const columns = header.split(",").map((name) => name.trim());

  const invoices = lines.map((line) => {
    const cells = line.split(",");
    return Object.fromEntries(columns.map((name, i) => [name, cells[i]?.trim() ?? ""]));
  });

  const totals = {};
  const problems = [];
  for (const [index, invoice] of invoices.entries()) {
    const amount = parseFloat(invoice.amount);
    if (Number.isNaN(amount)) {
      problems.push(`Line ${index + 2}: invalid amount "${invoice.amount}"`);
      continue;
    }
    const key = invoice.customer;
    if (!totals[key]) totals[key] = { customer: key, invoices: 0, paid: 0, open: 0, overdue: 0 };
    totals[key].invoices++;
    if (invoice.status === "paid") totals[key].paid += amount;
    else {
      totals[key].open += amount;
      if (invoice.due < "2026-12-01") totals[key].overdue += amount;
    }
  }

  const summary = Object.values(totals).sort((a, b) => b.overdue - a.overdue || a.customer.localeCompare(b.customer));
  const csv = [
    "customer,invoices,paid,open,overdue",
    ...summary.map((t) => [t.customer, t.invoices, t.paid.toFixed(2), t.open.toFixed(2), t.overdue.toFixed(2)].join(",")),
  ].join("\n");
  const upload = await uploadFile({ path: `reports/${quarter}-summary.csv`, content: csv });

  return {
    file: upload.url,
    customers: summary.length,
    totalOpen: summary.reduce((sum, t) => sum + t.open, 0).toFixed(2),
    worst: summary.slice(0, 3).map((t) => t.customer),
    problems,
  };
}
