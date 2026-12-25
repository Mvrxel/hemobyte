interface LedgerAccount {
  number: string;
  name: string;
  type: "expense" | "revenue" | "asset" | "liability";
  active: boolean;
}

interface AccountActivity {
  /** Period of the fiscal year: 1 is July, 12 is June. */
  period: number;
  /** Calendar month, e.g. "2025-07". */
  month: string;
  costCenter: string;
  costCenterName: string;
  /** US dollars. */
  debit: number;
  /** US dollars, never negative. On an expense account these are reversals and refunds, so what was spent is debit minus credit. */
  credit: number;
  /** false while the period can still receive postings. */
  closed: boolean;
}

declare const tools: {
  /** Finds ledger accounts by number or by a word in the name. */
  searchAccounts(input: { query: string }): Promise<{ accounts: LedgerAccount[] }>;

  /**
   * Gets the postings of one account in one fiscal year, summed per period and cost center.
   * A fiscal year runs from July 1 to June 30 and has the name of the year in which it ends: 2026 is July 2025 to June 2026.
   * Periods without postings are left out.
   */
  getAccountActivity(input: { accountNumber: string; fiscalYear: number; costCenter?: string }): Promise<{
    account: LedgerAccount;
    fiscalYear: number;
    activity: AccountActivity[];
  }>;
};
