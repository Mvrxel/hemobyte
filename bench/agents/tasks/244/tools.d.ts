type Currency = "EUR" | "USD" | "GBP" | "CHF";

interface Payment {
  id: string;
  type: "payment" | "refund";
  clientName: string;
  invoiceNumber: string | null;
  /** For a payment the day the money arrived, for a refund the day it was sent back to the client. YYYY-MM-DD, null while the status is "pending". */
  bookedOn: string | null;
  /** Always positive, also for a refund. In `currency`. */
  amount: number;
  currency: Currency;
  /** "completed": the money has arrived or has gone out. "pending": announced, not there yet. "failed": never arrived. */
  status: "completed" | "pending" | "failed";
  method: "bank_transfer" | "card" | "wallet";
}

declare const tools: {
  /** Lists payments from clients and refunds to them, newest first with pending ones at the top, 20 per page. `year` selects by `bookedOn` and leaves out pending ones. `nextPage` is null on the last page. */
  listPayments(input: { year?: number; currency?: Currency; status?: Payment["status"]; page?: number }): Promise<{ payments: Payment[]; nextPage: number | null }>;

  /**
   * Gets the official reference rate for a day: one unit of `from` is worth `rate` units of `to`.
   * No rates are published on weekends and bank holidays; for such a day it returns the last rate before it, and `publishedOn` tells which day that is.
   * Fails for a day in the future.
   */
  getExchangeRate(input: { from: Currency; to: Currency; date: string }): Promise<{ from: Currency; to: Currency; rate: number; publishedOn: string }>;
};
