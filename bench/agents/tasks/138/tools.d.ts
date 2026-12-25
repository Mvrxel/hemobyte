interface Customer {
  id: string;
  name: string;
  city: string;
  /** Name of the purchasing group that the customer belongs to, or `null`. */
  purchasingGroup: string | null;
  /** `inactive` customers can no longer order; their old documents are kept. */
  status: "active" | "inactive";
  customerSince: string;
}

interface Invoice {
  id: string;
  customerId: string;
  /** YYYY-MM-DD */
  invoiceDate: string;
  dueDate: string;
  /** Amounts in euros. `grossAmount` is `netAmount` plus `vatAmount`. */
  netAmount: number;
  vatAmount: number;
  grossAmount: number;
  /** `cancelled` invoices were withdrawn and do not count as turnover. */
  status: "open" | "paid" | "cancelled";
}

interface CreditNote {
  id: string;
  customerId: string;
  invoiceId: string;
  /** Day on which the credit note was issued, YYYY-MM-DD. */
  issuedOn: string;
  /** Credited amounts in euros, given as positive numbers. */
  netAmount: number;
  vatAmount: number;
  reason: string;
}

declare const tools: {
  /** Searches customers by a part of their name, city or purchasing group. Upper and lower case do not matter. */
  searchCustomers(input: { text: string }): Promise<{ customers: Customer[] }>;

  /** Lists the invoices of one customer, oldest first, 20 per page. `from` and `to` are invoice dates (YYYY-MM-DD), both included. */
  listInvoices(input: { customerId: string; from?: string; to?: string; page?: number }): Promise<{ invoices: Invoice[]; nextPage: number | null }>;

  /** Lists all credit notes of one customer, oldest first. `from` and `to` are issue dates (YYYY-MM-DD), both included. */
  listCreditNotes(input: { customerId: string; from?: string; to?: string }): Promise<{ creditNotes: CreditNote[] }>;
};
