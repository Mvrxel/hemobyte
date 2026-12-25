/** "landing" is a landing page made for a campaign. */
type PageType = "home" | "category" | "product" | "landing" | "blog" | "help";

interface PageStats {
  path: string;
  title: string;
  type: PageType;
  sessions: number;
  users: number;
  /** Share of sessions that left without doing anything else, from 0 to 1. 0.42 means 42%. */
  bounceRate: number;
  avgEngagementSeconds: number;
  /** Orders and sign-ups that started on this page. */
  conversions: number;
}

declare const tools: {
  /** Returns the figures of all pages for one calendar month (YYYY-MM), most sessions first; with `type`, only pages of that type. The current month has the figures so far. Data starts in April 2026, and earlier months give an empty list. */
  getPageReport(input: { month: string; type?: PageType }): Promise<{ month: string; pages: PageStats[] }>;

  /** Returns where the sessions of one page came from in one calendar month (YYYY-MM), biggest source first. Fails if the page does not exist. */
  getTrafficSources(input: { month: string; path: string }): Promise<{
    month: string;
    path: string;
    sources: { source: string; medium: "organic" | "email" | "social"; sessions: number }[];
  }>;
};
