interface DayReport {
  /** Local date in Halifax, YYYY-MM-DD. */
  date: string;
  /** true if the café did not open that day; all amounts are 0 then. */
  closed: boolean;
  /** Everything taken in that day in Canadian dollars, including sales tax, after refunds. Is the sum of `cash` and `card`. */
  takings: number;
  cash: number;
  card: number;
  /** Tips paid by card, not part of the takings. */
  cardTips: number;
  receipts: number;
  note: string | null;
}

declare const tools: {
  /** Gets the end-of-day reports of the till for one month, one entry per calendar day. `month` looks like "2026-08". The till has been in use since June 2026. */
  getMonthReport(input: { month: string }): Promise<{ month: string; currency: "CAD"; days: DayReport[] }>;
};
