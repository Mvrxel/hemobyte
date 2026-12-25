interface KeywordRow {
  keywordId: string;
  keyword: string;
  matchType: "exact" | "phrase" | "broad";
  campaignId: string;
  campaignName: string;
  /** Whether the keyword is switched on at this moment. */
  status: "enabled" | "paused";
  /** How often an ad was shown in the month. */
  impressions: number;
  clicks: number;
  /** What the clicks of the month cost, in US dollars. */
  cost: number;
  /** Average cost per click in US dollars, `null` if there were no clicks. */
  averageCpc: number | null;
  /** Number of trial lessons that were booked after a click on the ad. */
  conversions: number;
}

interface Campaign {
  id: string;
  name: string;
  status: "enabled" | "paused";
  /** US dollars per day. */
  dailyBudget: number;
}

declare const tools: {
  /** Lists the campaigns of the Google Ads account. */
  listCampaigns(input: {}): Promise<Campaign[]>;

  /** Returns the results of every keyword for one calendar month (YYYY-MM), sorted by campaign, 25 rows per page, first page is 1. The current month contains the days until now. A month without ads gives no rows. Give a campaign id to get only its keywords. */
  getKeywordReport(input: { month: string; campaignId?: string; page?: number }): Promise<{ rows: KeywordRow[]; totalRows: number; nextPage: number | null }>;
};
