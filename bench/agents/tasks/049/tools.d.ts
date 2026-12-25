interface Receivable {
  documentNumber: string;
  type: "invoice" | "credit_note";
  customerId: string;
  customerName: string;
  /** Calendar date in Ireland, e.g. "2026-05-18". */
  documentDate: string;
  /** Last day on which the customer pays on time. null for credit notes. */
  dueDate: string | null;
  /** Full amount in euros including VAT. Negative for credit notes. */
  amount: number;
  /** Part of `amount` that is still to be paid, in euros. 0 when paid or written off. */
  openAmount: number;
  /** "open": nothing paid yet. "partly_paid": some of it paid. "written_off": given up, no longer a receivable. */
  status: "open" | "partly_paid" | "paid" | "written_off";
  /** Number of reminders sent so far. */
  reminders: number;
  district: "Limerick" | "Clare" | "North Tipperary";
}

declare const tools: {
  /**
   * Lists invoices and credit notes to business customers, newest first, 100 per page.
   * `page` starts at 1. `nextPage` is null on the last page.
   */
  listReceivables(input: {
    status?: Receivable["status"];
    customerId?: string;
    page?: number;
  }): Promise<{ items: Receivable[]; totalCount: number; nextPage: number | null }>;

  /** Gets contact and credit data of one customer. `creditLimit` is in euros. */
  getCustomer(input: { customerId: string }): Promise<{
    id: string;
    name: string;
    contactEmail: string | null;
    paymentTermDays: number;
    creditLimit: number;
  }>;
};
