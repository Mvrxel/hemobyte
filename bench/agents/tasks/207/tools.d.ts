interface AdCampaign {
  id: string;
  name: string;
  platform: "google" | "linkedin" | "instagram";
  /** Which kind of programme the campaign advertises. */
  degreeLevel: "bachelor" | "master" | "phd";
  /** Code in the links of the campaign. The application portal stores the same code. */
  utmCampaign: string;
  startDate: string;
  endDate: string | null;
}

interface CampaignTotals {
  campaignId: string;
  from: string;
  to: string;
  /** Amount spent in euros. */
  spend: number;
  impressions: number;
  clicks: number;
}

interface Application {
  id: string;
  submittedAt: string;
  programme: string;
  degreeLevel: "bachelor" | "master" | "phd";
  status: "received" | "in_review" | "offer" | "rejected" | "withdrawn";
  /** Country of the applicant, two-letter code. */
  country: string;
  /** Campaign code of the link through which the applicant came to the portal. `null` if there was none. */
  utmCampaign: string | null;
}

declare const tools: {
  /** Lists the advertising campaigns of the university on all platforms. */
  listAdCampaigns(input: { degreeLevel?: AdCampaign["degreeLevel"] }): Promise<{ campaigns: AdCampaign[] }>;

  /** Returns what one campaign spent and achieved between two dates (YYYY-MM-DD, both days included). */
  getCampaignTotals(input: { campaignId: string; from: string; to: string }): Promise<CampaignTotals>;

  /** Lists applications submitted between two dates (YYYY-MM-DD, both days included), oldest first, 50 per page. Pages start at 1. Applications that were started but not submitted are not included. */
  listApplications(input: { submittedFrom: string; submittedTo: string; degreeLevel?: Application["degreeLevel"]; page?: number }): Promise<{ applications: Application[]; page: number; pageCount: number; totalCount: number }>;
};
