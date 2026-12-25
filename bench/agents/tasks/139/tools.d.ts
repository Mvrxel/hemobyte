interface Payment {
  id: string;
  supplierId: string;
  supplierName: string;
  /** Invoice number as the clerk typed it. null when there was no invoice, for example for a property tax instalment. */
  supplierInvoiceNumber: string | null;
  /** Canadian dollars. */
  amount: number;
  method: "eft" | "cheque" | "wire";
  /** Calendar date, e.g. "2026-02-10". */
  paidOn: string;
  /**
   * "cleared": the money has left our account. "issued": on its way to the supplier.
   * "returned": the bank sent the money back to us. "voided": stopped before it was cashed.
   */
  status: "cleared" | "issued" | "returned" | "voided";
  branch: string;
  enteredBy: string;
}

declare const tools: {
  /**
   * Lists payments to suppliers with a payment date from `from` to `to`, both days included, oldest first.
   * Returns up to 100 payments at a time; pass `nextCursor` as `cursor` to get the next ones. It is null at the end.
   */
  listPayments(input: { from: string; to: string; supplierId?: string; cursor?: string }): Promise<{
    payments: Payment[];
    nextCursor: string | null;
  }>;
};
