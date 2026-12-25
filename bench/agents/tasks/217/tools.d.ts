/** The closing report of the till for one day of business. All amounts are in pounds. */
interface DayReport {
  /** The day on which the pub opened, YYYY-MM-DD. Takings after midnight count for this day. */
  date: string;
  foodSales: number;
  drinkSales: number;
  refunds: number;
  tipsCash: number;
  /** Tips paid by card, after the card fee. */
  tipsCard: number;
  closedBy: string;
}

interface Shift {
  id: string;
  /** The day on which the shift started, YYYY-MM-DD. */
  date: string;
  staffName: string;
  position: "owner" | "bar" | "floor" | "kitchen";
  plannedStart: string;
  plannedEnd: string;
  status: "planned" | "worked" | "no_show";
  /** Hours actually worked, without breaks. `null` unless the status is "worked". */
  hoursWorked: number | null;
}

declare const tools: {
  /** Returns the closing report of one day (YYYY-MM-DD). Fails if the till has not been closed for that day. */
  getDayReport(input: { date: string }): Promise<DayReport>;

  /** Lists the shifts that started on one day (YYYY-MM-DD). Somebody who works at lunch and in the evening has two shifts. Times are local, 24-hour HH:MM. */
  listShifts(input: { date: string }): Promise<Shift[]>;
};
