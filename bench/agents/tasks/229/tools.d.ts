interface PayableInvoice {
  id: string;
  supplierName: string;
  supplierInvoiceNumber: string;
  /** Date printed on the invoice, e.g. "2026-04-23". */
  invoiceDate: string;
  /** Date on which the invoice reached us. */
  receivedDate: string;
  /** Euros, including VAT. */
  grossAmount: number;
  /** "in_check": somebody still has to approve it. "approved": may be paid. */
  status: "in_check" | "approved" | "paid" | "disputed";
  /** Code of the payment terms, see the list of payment terms. */
  termsCode: string;
  costCenter: string;
}

interface PaymentTerms {
  code: string;
  description: string;
  /** Percent of the gross amount that we may deduct when we pay early. null when there is no discount. */
  discountPercent: number | null;
  /** The last discount day is this many calendar days after the start date. null when there is no discount. */
  discountDays: number | null;
  /** The invoice is due this many calendar days after the start date. */
  netDays: number;
  /** Start date from which the days count. */
  countsFrom: "invoice_date" | "received_date";
}

declare const tools: {
  /** Lists supplier invoices, newest invoice date first, 10 per page. `page` starts at 1. */
  listInvoices(input: { status?: PayableInvoice["status"]; page?: number }): Promise<{
    invoices: PayableInvoice[];
    page: number;
    pageCount: number;
  }>;

  /** Lists all payment terms that suppliers can have. */
  listPaymentTerms(input: {}): Promise<{ terms: PaymentTerms[] }>;

  /** Lists the public holidays at our head office in Cologne for one calendar year. */
  listPublicHolidays(input: { year: number }): Promise<{ holidays: { date: string; name: string }[] }>;
};
