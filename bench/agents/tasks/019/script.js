const isMarshTilley = (invoice) =>
  /marsh/i.test(invoice.supplierName) && /tilley/i.test(invoice.supplierName);

const byNumber = await tools.searchInvoices({ query: "20871" });
let matches = byNumber.invoices.filter(isMarshTilley);

// The search also finds longer numbers that contain 20871, so prefer the exact number.
const exact = matches.filter((invoice) => /(^|\D)0*20871(\D|$)/.test(invoice.supplierInvoiceNumber));
if (exact.length > 0) matches = exact;

if (matches.length === 0) {
  // The number may be registered in another notation, such as "20 871".
  const bySupplier = await tools.searchInvoices({ query: "Tilley" });
  matches = bySupplier.invoices.filter((invoice) =>
    invoice.supplierInvoiceNumber.replace(/\D/g, "").includes("20871")
  );
  if (matches.length === 0) {
    return {
      found: false,
      invoicesFromThisSupplier: bySupplier.invoices,
      invoicesWithThisNumberFromOthers: byNumber.invoices,
    };
  }
}

const invoices = await Promise.all(matches.map((invoice) => tools.getInvoice({ id: invoice.id })));

return {
  found: true,
  invoices: invoices.map((invoice) => ({
    id: invoice.id,
    supplierName: invoice.supplierName,
    supplierInvoiceNumber: invoice.supplierInvoiceNumber,
    invoiceDate: invoice.invoiceDate,
    dueDate: invoice.dueDate,
    grossAmount: invoice.grossAmount,
    status: invoice.status,
    department: invoice.department,
    purchaseOrderNumber: invoice.purchaseOrderNumber,
    payment: invoice.payment,
    hold: invoice.hold,
  })),
};
