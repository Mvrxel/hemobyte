interface BankAccount {
  id: string;
  /** Internal name, e.g. "Payroll Lyon". */
  name: string;
  company: string;
  bankName: string;
  /** Two-letter country code of the bank. */
  country: string;
  /** Three-letter currency code. All amounts of the account are in this currency. */
  currency: string;
  accountNumberLast4: string;
  /** Lowest closing balance that the group's cash policy allows. null when the policy sets none, as for accounts that are swept to zero every night. */
  minimumBalance: number | null;
  status: "active" | "closed";
}

interface DailyBalance {
  accountId: string;
  date: string;
  openingBalance: number;
  totalCredits: number;
  totalDebits: number;
  /** Booked balance at the end of the day. Negative when overdrawn. */
  closingBalance: number;
}

declare const tools: {
  /** Lists the group's bank accounts, also closed ones. */
  listBankAccounts(input: { status?: BankAccount["status"]; company?: string }): Promise<{ accounts: BankAccount[] }>;

  /**
   * Gets the balance of one account from the bank statement of one day, e.g. "2026-09-14". `balance` is null when there is
   * no statement for that day, because the bank has not sent it yet or it was not a business day. Statements go back to 2026-09-01.
   */
  getDailyBalance(input: { accountId: string; date: string }): Promise<{ balance: DailyBalance | null }>;

  /** Gets the reference exchange rates of one business day. Each rate says how many units of the currency one euro buys. */
  getExchangeRates(input: { date: string }): Promise<{ base: "EUR"; date: string; rates: { [currency: string]: number } }>;
};
