interface SitePage {
  /** Path on the website, for example "/contact". */
  path: string;
  title: string;
  status: "published" | "hidden";
  lastEditedOn: string;
}

interface DayStats {
  /** Calendar day in the website's own time zone, "YYYY-MM-DD". */
  date: string;
  visits: number;
  /** Different people. One person can be behind several visits. */
  visitors: number;
  averageSeconds: number;
}

declare const tools: {
  /** Lists all pages of the website. */
  listPages(input: {}): Promise<{ pages: SitePage[] }>;
  /** Daily visits to one page, oldest day first. `from` and `to` are days ("YYYY-MM-DD"), both included, and at most 100 days apart. Days without visits are left out. */
  getPageVisits(input: { path: string; from: string; to: string }): Promise<{ path: string; days: DayStats[] }>;
};
