interface Category {
  id: string;
  name: string;
  type: "income" | "expense" | "other";
  /** Archived categories can no longer be used for transactions. */
  archived: boolean;
}

interface Transaction {
  id: string;
  accountId: string;
  /** Booking date, YYYY-MM-DD. */
  date: string;
  /** The text exactly as the bank delivers it, usually in capitals. */
  description: string;
  /** Name of the shop or person as the bank feed recognised it, null if it did not. */
  counterparty: string | null;
  /** Pounds sterling. Negative is money out, positive is money in. */
  amount: number;
  /** null while nobody has given the transaction a category. */
  categoryId: string | null;
  note: string | null;
  receiptAttached: boolean;
}

declare const tools: {
  /** Lists all bookkeeping categories, including archived ones. */
  listCategories(input: {}): Promise<{ categories: Category[] }>;

  /**
   * Lists bank transactions, newest first, 40 per page. `from` and `to` are dates and both included.
   * `categorised: false` gives only transactions without a category, `true` only those with one.
   * Pass `nextCursor` as `cursor` for the next page; it is null on the last page. A cursor stays valid when transactions are changed in between.
   */
  listTransactions(input: { from?: string; to?: string; categorised?: boolean; cursor?: string }): Promise<{ transactions: Transaction[]; nextCursor: string | null }>;

  /**
   * Changes the category or the note of one transaction and returns it. Fields that are left out stay as they are.
   * Fails with "Period is locked" if the transaction belongs to a period that was already filed with the tax office.
   * Now and then fails with "Service temporarily unavailable"; nothing was changed then, and the same call can be made again.
   */
  updateTransaction(input: { transactionId: string; categoryId?: string | null; note?: string | null }): Promise<Transaction>;
};
