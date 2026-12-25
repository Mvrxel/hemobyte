interface Contract {
  id: string;
  provider: string;
  /** What the contract is for. */
  subject: string;
  category: "premises" | "insurance" | "telecom" | "software" | "equipment" | "services" | "energy";
  customerNumber: string | null;
  /** "active": running. "cancelled": notice has been given, the contract runs until `termEndsOn` and then stops. "ended": over. */
  status: "active" | "cancelled" | "ended";
  /** Date, YYYY-MM-DD. */
  startedOn: string;
  /** Last day of the current term, YYYY-MM-DD. Null for contracts without a fixed term, which can be ended at any time with the notice period. */
  termEndsOn: string | null;
  /** True if a new term starts after `termEndsOn` when nobody gives notice. False if the contract simply stops on that day. */
  renewsAutomatically: boolean;
  /** Length of the next term in months, null if the contract does not renew. */
  renewalMonths: number | null;
  /**
   * Notice must be given at the latest this long before `termEndsOn`: with a term that ends on 2027-06-30 and
   * a notice period of 2 weeks, the last day is 2027-06-16. Months count back to the same day of the month,
   * or to the last day of the month if that month is shorter. Null if there is nothing to give notice for.
   */
  noticePeriod: { count: number; unit: "days" | "weeks" | "months" } | null;
  /** In euros, VAT included. */
  monthlyCost: number;
}

interface CalendarEvent {
  id: string;
  title: string;
  /** Date, YYYY-MM-DD. */
  date: string;
  notes: string | null;
}

declare const tools: {
  /** Lists the contracts stored for the business, sorted by provider. Without `status` it returns all of them. */
  listContracts(input: { status?: Contract["status"] }): Promise<{ contracts: Contract[] }>;

  /** Creates an all-day event in the user's own calendar. `date` is YYYY-MM-DD. */
  createCalendarEvent(input: { title: string; date: string; notes?: string }): Promise<CalendarEvent>;
};
