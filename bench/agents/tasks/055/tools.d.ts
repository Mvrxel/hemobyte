interface ExpenseItem {
  id: string;
  /** Date on the receipt, YYYY-MM-DD. */
  date: string;
  category: "transport" | "accommodation" | "meals" | "visa" | "communication" | "event" | "other";
  merchant: string;
  description: string | null;
  /** In `currency`. */
  amount: number;
  /** ISO currency code. */
  currency: string;
  /** Items on the corporate card are billed to the university directly. */
  paidWith: "cash" | "personal_card" | "corporate_card";
  /** "rejected" items are not reimbursed. */
  review: "accepted" | "rejected";
  reviewNote: string | null;
  receiptAttached: boolean;
}

interface ExpenseReport {
  id: string;
  employee: { id: string; name: string; faculty: string };
  title: string;
  /** Dates, YYYY-MM-DD. */
  tripStart: string;
  tripEnd: string;
  status: "draft" | "submitted" | "reviewed" | "settled";
  /** Money paid out to the employee before the trip. */
  advance: { amount: number; currency: string; paidOn: string } | null;
  items: ExpenseItem[];
}

declare const tools: {
  /** Returns an expense report with all its items. Fails if the report does not exist. */
  getExpenseReport(input: { reportId: string }): Promise<ExpenseReport>;

  /**
   * Returns the finance department's exchange rates for one day. `rates` gives the units of each currency for 1 euro.
   * On weekends the rates of the Friday before apply and are returned; `publishedOn` is the day they were published.
   * Fails if there are no rates on file for the date.
   */
  getExchangeRates(input: { date: string }): Promise<{
    date: string;
    publishedOn: string;
    base: "EUR";
    rates: { USD: number; GBP: number; KES: number; RWF: number };
  }>;
};
