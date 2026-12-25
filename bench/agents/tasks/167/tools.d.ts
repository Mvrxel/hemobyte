interface Budget {
  id: string;
  /** Such as "Goodwill" or "Training". */
  name: string;
  year: number;
  quarter: 1 | 2 | 3 | 4;
  /** Full amount for the quarter in euros, including anything carried over. Payments are not taken off here. */
  amount: number;
  owner: string;
}

interface GoodwillPayment {
  id: string;
  bookingRef: string;
  customerName: string;
  reason: "delay" | "cancelled_sailing" | "cabin" | "food" | "lost_property" | "other";
  /** Euros. */
  amount: number;
  /** "withdrawn" was approved but then taken back before any money went out. */
  status: "pending" | "approved" | "paid" | "declined" | "withdrawn";
  requestedBy: string;
  requestedOn: string;
  paidOn: string | null;
}

declare const tools: {
  /** Lists the customer care department's budgets for a year, one entry per name and quarter. */
  listBudgets(input: { year: number }): Promise<{ budgets: Budget[] }>;

  /** Lists all goodwill payments that are booked against one budget, whatever their status, oldest first. */
  listGoodwillPayments(input: { budgetId: string }): Promise<{ payments: GoodwillPayment[] }>;
};
