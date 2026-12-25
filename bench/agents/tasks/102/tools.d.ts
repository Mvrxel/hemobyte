interface Client {
  id: string;
  name: string;
  contactName: string;
  contactPhone: string | null;
  /** Currency of all amounts of this client. */
  currency: "EUR" | "GBP";
  /** "active": you manage the ads now. "ended": former client. */
  status: "active" | "ended";
  clientSince: string;
}

interface Campaign {
  id: string;
  clientId: string;
  name: string;
  /** What the campaign is set up to achieve. */
  objective: "leads" | "awareness";
  status: "running" | "paused" | "ended";
  startDate: string;
}

interface CampaignMonth {
  campaignId: string;
  impressions: number;
  clicks: number;
  /** Money spent, in millionths of the client's currency: 12500000 is 12.50. */
  costMicros: number;
  /** Phone calls and forms that came from the ads. */
  leads: number;
}

declare const tools: {
  /** Lists all clients of the agency account, current and former. */
  listClients(input: {}): Promise<{ clients: Client[] }>;
  /** Lists all campaigns of one client, whatever their status. */
  listCampaigns(input: { clientId: string }): Promise<{ campaigns: Campaign[] }>;
  /** Results of one client in one calendar month, one row per campaign. Campaigns that were not shown in that month are left out. `month` looks like "2026-11"; only the current month and the two before it are available, other months give an error. */
  getMonthlyReport(input: { clientId: string; month: string }): Promise<{ clientId: string; month: string; rows: CampaignMonth[] }>;
};
