type InvoiceStatus =
  | "received"   // registered, nobody has checked it yet
  | "on_hold"    // stopped, see `hold`; it is not paid until the hold is lifted
  | "approved"   // released for the next payment run
  | "paid"
  | "cancelled";

interface InvoiceSummary {
  id: string;
  supplierId: string;
  supplierName: string;
  /** The number that the supplier printed on the invoice. */
  supplierInvoiceNumber: string;
  /** Calendar date, e.g. "2026-02-16". */
  invoiceDate: string;
  dueDate: string;
  /** Including VAT, in pounds. */
  grossAmount: number;
  currency: "GBP";
  status: InvoiceStatus;
}

interface InvoiceDetails extends InvoiceSummary {
  netAmount: number;
  vatAmount: number;
  purchaseOrderNumber: string | null;
  department: string;
  /** Filled once the invoice is paid, otherwise null. */
  payment: { paidOn: string; reference: string; method: "bacs" | "faster_payment" | "cheque" } | null;
  /** Filled while the status is "on_hold", otherwise null. */
  hold: {
    reason: "over_purchase_order" | "no_purchase_order" | "goods_not_received" | "bank_details_check";
    note: string;
    placedOn: string;
    placedBy: string;
    /** The person who has to act before the hold can be lifted. */
    waitingFor: string;
  } | null;
}

declare const tools: {
  /**
   * Finds supplier invoices. `query` is looked for in the supplier's name and in the supplier's invoice number,
   * ignoring upper and lower case. Returns at most 25 invoices, newest invoice date first.
   */
  searchInvoices(input: { query: string; status?: InvoiceStatus }): Promise<{ invoices: InvoiceSummary[] }>;

  /** Gets one invoice with its payment and hold details. `id` is the `id` of an invoice from the search. */
  getInvoice(input: { id: string }): Promise<InvoiceDetails>;
};
