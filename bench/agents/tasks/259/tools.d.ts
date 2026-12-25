interface Customer {
  id: string;
  name: string;
  city: string;
  accountManager: string | null;
  /** Total of the customer's open items in pounds. */
  balance: number;
}

interface OpenItem {
  documentNumber: string;
  type: "invoice" | "credit_note";
  documentDate: string;
  dueDate: string;
  /** Pounds, including VAT. Negative for credit notes. */
  originalAmount: number;
  /** What is still unpaid, or for a credit note still unused, in pounds. Negative for credit notes. */
  openAmount: number;
  /** The customer's own order number, if they gave one. */
  customerReference: string | null;
}

declare const tools: {
  /** Finds customers by a part of their name, ignoring upper and lower case. */
  searchCustomers(input: { name: string }): Promise<{ customers: Customer[] }>;

  /** Lists the invoices and credit notes of one customer that are not settled yet, oldest first. */
  listOpenItems(input: { customerId: string }): Promise<{ customerId: string; items: OpenItem[] }>;
};
