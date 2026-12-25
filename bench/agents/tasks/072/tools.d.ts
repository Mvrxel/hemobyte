interface Campaign {
  id: string;
  name: string;
  subject: string;
  status: "draft" | "scheduled" | "sent";
  /** When the newsletter went out or will go out, in UTC. `null` for drafts. */
  sendAt: string | null;
  recipients: number;
}

interface OpenEvent {
  campaignId: string;
  contactId: string;
  /** Moment of the open in UTC, for example "2026-12-03T15:04:09Z". */
  openedAt: string;
  device: "phone" | "tablet" | "desktop";
}

declare const tools: {
  /** Settings of the newsletter account. `timeZone` is the IANA name of the time zone that the account's owner has chosen. */
  getAccount(input: {}): Promise<{ id: string; organisation: string; timeZone: string; plan: string; contacts: number }>;
  /** Lists the newsletters of the account, the latest `sendAt` first and drafts at the top. */
  listCampaigns(input: { status?: Campaign["status"] }): Promise<{ campaigns: Campaign[] }>;
  /** Lists every open of one newsletter, newest first, 50 per page. The first page is 1. A person who opens it several times appears several times. */
  listOpens(input: { campaignId: string; page?: number }): Promise<{ opens: OpenEvent[]; nextPage: number | null; total: number }>;
};
