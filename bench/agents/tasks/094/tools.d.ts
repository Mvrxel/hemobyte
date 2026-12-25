interface Contract {
  id: string;
  supplier: string;
  description: string;
  status: "active" | "cancelled" | "expired";
  /** YYYY-MM-DD */
  startedOn: string;
  /** Last day of the current term, YYYY-MM-DD. */
  currentTermEndsOn: string;
  /** true: a new term of `renewalMonths` starts by itself unless notice is given in time. false: the contract simply ends. */
  autoRenews: boolean;
  renewalMonths: number | null;
  /**
   * The last day for giving notice is this long before `currentTermEndsOn`, and notice on that day is still in time.
   * Months go back to the same day of the month, or to the last day of a month that is too short:
   * one month before 2026-10-15 is 2026-09-15, one month before 2026-10-31 is 2026-09-30.
   */
  noticePeriod: { value: number; unit: "days" | "weeks" | "months" };
  /** Pounds sterling including VAT, for one billing period. */
  price: number;
  billingPeriod: "month" | "quarter" | "year";
  contactEmail: string | null;
  /** When the contract was cancelled, null if it was not. */
  cancelledOn: string | null;
  notes: string | null;
}

declare const tools: {
  /** Lists the contracts and subscriptions of the company, sorted by supplier. Without `status` it returns all of them. */
  listContracts(input: { status?: Contract["status"] }): Promise<{ contracts: Contract[] }>;
};
