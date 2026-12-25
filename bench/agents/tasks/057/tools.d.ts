interface PageRow {
  path: string;
  title: string;
  /** "campaign" are the landing pages made for ads and mailings. */
  pageGroup: "campaign" | "product" | "service" | "blog";
  /** Visits that started on this page. */
  sessions: number;
  /** Share of these sessions that ended without a second page or a click, from 0 to 1. */
  bounceRate: number;
  /** Average time on the page in seconds. `null` for pages without time tracking. */
  avgSecondsOnPage: number | null;
  formSubmissions: number;
}

declare const tools: {
  /** Returns the entry page report of our website for one full calendar month, given as YYYY-MM. Pages without any session in that month are left out; rows are sorted by sessions, highest first. Reports exist from 2025-12 up to the last finished month. */
  getEntryPageReport(input: { month: string; pageGroup?: PageRow["pageGroup"] }): Promise<{ month: string; rows: PageRow[] }>;
};
