interface Account {
  id: string;
  name: string;
  iban: string;
  type: "current" | "savings";
  holders: string[];
  /** Euros. */
  balance: number;
}

interface Transaction {
  id: string;
  /** Day of the payment, YYYY-MM-DD. */
  date: string;
  name: string;
  city: string | null;
  /** Euros. Negative is money out, positive is money in. */
  amount: number;
  method: "card" | "transfer" | "direct_debit" | "interest";
  /** The card that was used; null if the payment was not made by card. */
  card: { last4: string; holder: string } | null;
  description: string | null;
}

declare const tools: {
  /** Lists the bank accounts that the user can see. */
  listAccounts(input: {}): Promise<{ accounts: Account[] }>;

  /**
   * Searches the transactions of one account, newest first, at most 100 results. `from` and `to` are dates and both included.
   * `minAmount` and `maxAmount` are in euros without a sign, so they work the same for money in and money out. `text` searches in name and description.
   */
  searchTransactions(input: { accountId: string; from?: string; to?: string; minAmount?: number; maxAmount?: number; text?: string }): Promise<{ transactions: Transaction[] }>;
};
