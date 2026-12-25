interface Payout {
  id: string;
  /** The day the money arrives in our bank account, for example "2026-06-03". */
  arrivalDate: string;
  /** Euro cents: the sum of `net` over all transactions of the payout. */
  amount: number;
  currency: "EUR";
  status: "paid" | "pending" | "failed";
  transactionCount: number;
}

interface PayoutTransaction {
  id: string;
  type: "payment" | "refund";
  /** The payment that was made or refunded, for example "pay_52117". */
  paymentId: string;
  /** The order in our online shop. */
  orderNumber: string;
  method: "card" | "ideal";
  /** Two-letter code of the country that issued the card. `null` for iDEAL. */
  cardCountry: string | null;
  /** Euro cents. Negative for refunds. */
  amount: number;
  /** Euro cents that the provider kept. */
  fee: number;
  /** Euro cents: `amount` minus `fee`. */
  net: number;
  /** UTC. */
  createdAt: string;
}

declare const tools: {
  /** Lists the payouts from the payment provider to our bank account, newest first. The dates are inclusive. */
  listPayouts(input: { arrivalFrom?: string; arrivalTo?: string }): Promise<{ payouts: Payout[] }>;

  /**
   * Lists the payments and refunds that make up one payout, oldest first, up to 50 at a time.
   * To get the next ones, pass the id of the last transaction you received as `startingAfter`.
   */
  listPayoutTransactions(input: { payoutId: string; startingAfter?: string }): Promise<{ transactions: PayoutTransaction[]; hasMore: boolean }>;
};
