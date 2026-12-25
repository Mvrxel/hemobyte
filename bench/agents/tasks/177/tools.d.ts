interface AdAccount {
  id: string;
  name: string;
  /** Country that the account advertises in, two-letter code. */
  country: string;
  currency: string;
  /** A closed account stays in the list, but its campaigns can no longer be read. */
  status: "active" | "closed";
}

interface Campaign {
  id: string;
  accountId: string;
  name: string;
  type: "search" | "shopping" | "display" | "video";
  status: "enabled" | "paused" | "ended";
  startDate: string;
  endDate: string | null;
  /** In the currency of the account. */
  dailyBudget: number;
}

interface Ad {
  id: string;
  campaignId: string;
  headline: string;
  finalUrl: string;
  /** Our own switch for this ad. */
  status: "enabled" | "paused" | "removed";
  /** Decision of the ad network. "limited" ads run, but not for everybody. */
  review: "approved" | "limited" | "in_review" | "disapproved";
  /** What the ad network objects to. Empty for approved ads. */
  policyFindings: { topic: string; explanation: string }[];
  updatedAt: string;
}

declare const tools: {
  /** Lists all ad accounts of our company. */
  listAdAccounts(input: {}): Promise<{ accounts: AdAccount[] }>;

  /** Lists the campaigns of one active account. Fails for a closed account. */
  listCampaigns(input: { accountId: string }): Promise<{ campaigns: Campaign[] }>;

  /** Lists all ads of one campaign, also the paused and removed ones. */
  listAds(input: { campaignId: string }): Promise<{ ads: Ad[] }>;
};
