interface SearchQuery {
  /** What people typed into Google, in lower case. */
  query: string;
  clicks: number;
  /** How often a page of the site was shown in the results. */
  impressions: number;
  /** Clicks divided by impressions, from 0 to 1. */
  clickRate: number;
  /** Average position in the results, with one decimal. 1 is the top; there are ten results on a page. */
  position: number;
}

declare const tools: {
  /** Google searches for which the website was shown in the given period, most clicks first. Returns 25 rows unless `limit` says otherwise; `limit` can be at most 500. */
  getSearchQueries(input: { period: "last7days" | "last28days" | "last3months"; limit?: number }): Promise<{ period: string; totalQueries: number; queries: SearchQuery[] }>;
};
