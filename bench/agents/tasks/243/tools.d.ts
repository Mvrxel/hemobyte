interface Invoice {
  /** Such as "2025-0148" */
  number: string;
  /** A credit note gives money back, for example for corked bottles. Its amounts are negative. */
  type: "invoice" | "credit_note";
  customerId: string;
  customerName: string;
  /** YYYY-MM-DD */
  issuedOn: string;
  /** In euros, before VAT. */
  net: number;
  vat: number;
  gross: number;
  /** `void` means it was issued by mistake and does not count. */
  status: "open" | "paid" | "void";
}

interface Customer {
  id: string;
  name: string;
  kind: "restaurant" | "shop" | "caterer" | "private";
  city: string;
  contactPerson: string | null;
  phone: string | null;
  email: string | null;
}

declare const tools: {
  /** Lists invoices and credit notes, newest first, 100 per page. `from` and `to` are dates of issue (YYYY-MM-DD), both included. `nextPage` is null on the last page. */
  listInvoices(input: { from?: string; to?: string; customerId?: string; page?: number }): Promise<{ invoices: Invoice[]; nextPage: number | null }>;

  /** Returns one customer. */
  getCustomer(input: { id: string }): Promise<Customer>;
};
