interface Campaign {
  id: string;
  name: string;
  type: "trade_fair" | "webinar" | "mailing";
  /** Date, YYYY-MM-DD. */
  startDate: string;
  /** Date, YYYY-MM-DD. */
  endDate: string;
}

interface Contact {
  id: string;
  firstName: string;
  lastName: string;
  company: string;
  jobTitle: string | null;
  email: string | null;
  phone: string | null;
  /** Free text that the sales person typed in. The contacts and their phone numbers are German. */
  notes: string | null;
  /** The campaign through which the contact came in. */
  campaignId: string | null;
  owner: string;
  /** ISO date-time in UTC. */
  createdAt: string;
}

declare const tools: {
  /** Lists the marketing campaigns and events in the CRM, latest first. */
  listCampaigns(input: { type?: Campaign["type"] }): Promise<{ campaigns: Campaign[] }>;

  /** Lists contacts in the order in which they were added, all of them or those of one campaign or one owner. */
  listContacts(input: { campaignId?: string; owner?: string }): Promise<{ contacts: Contact[] }>;
};
