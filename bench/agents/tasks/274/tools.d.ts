interface LedgerEntry {
  id: string;
  /** YYYY-MM-DD */
  date: string;
  description: string;
  direction: "in" | "out";
  /** US dollars, always positive. */
  amount: number;
  account: "checking" | "cash_box";
  /** The fundraiser the entry belongs to; null for everything that has to do with no fundraiser. */
  fundraiser: string | null;
  checkNumber: string | null;
  enteredBy: string;
  /** true if the entry was a mistake and has been struck out. It does not count. */
  voided: boolean;
}

declare const tools: {
  /** Lists the entries of the association's cash book in date order. `from` and `to` are dates and both included; without them it returns the whole book. */
  listLedgerEntries(input: { from?: string; to?: string; account?: LedgerEntry["account"] }): Promise<{ entries: LedgerEntry[] }>;
};
