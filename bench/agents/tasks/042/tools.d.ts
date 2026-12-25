interface ShortLink {
  id: string;
  /** The short address that people click, for example "https://wo.lle/socken". */
  shortUrl: string;
  title: string | null;
  /** The full address that the short link leads to. */
  destinationUrl: string;
  /** Archived links no longer work and are kept only for their statistics. */
  status: "active" | "archived";
  /** Locked links, for example ones printed as a QR code, cannot be changed until someone unlocks them in the app. */
  locked: boolean;
  tags: string[];
  /** Day on which the link was made, "YYYY-MM-DD". */
  createdOn: string;
  clicksTotal: number;
}

declare const tools: {
  /** Lists all short links of the account, newest first, 25 per page. The first page is 1. */
  listLinks(input: { page?: number }): Promise<{ links: ShortLink[]; nextPage: number | null; total: number }>;
  /** Changes the destination or the title of a short link and returns the link as it is now. Gives an error for unknown and for locked links. Now and then it fails with "Service unavailable, please try again"; nothing has changed then, and the same call works when it is repeated. */
  updateLink(input: { linkId: string; destinationUrl?: string; title?: string }): Promise<ShortLink>;
  /** Clicks on one short link in the last 30 days, by country. */
  getLinkClicks(input: { linkId: string }): Promise<{ linkId: string; clicks: number; byCountry: { country: string; clicks: number }[] }>;
};
