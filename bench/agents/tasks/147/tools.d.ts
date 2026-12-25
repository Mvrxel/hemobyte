interface ShortLink {
  id: string;
  /** The short address, which is also what the QR code contains. */
  shortUrl: string;
  targetUrl: string;
  /** Free text from the person who made the link. Usually campaign, material and where it is used. */
  title: string;
  campaign: string | null;
  medium: "poster" | "flyer" | "email" | "social" | "press" | "screen";
  createdAt: string;
  createdBy: string;
  /** An archived link no longer works. */
  archived: boolean;
  /** Scans and clicks since the link was made. */
  totalClicks: number;
}

declare const tools: {
  /** Finds short links whose title or campaign name contains every word of `query`; upper and lower case make no difference. Newest first. Archived links are only returned with `includeArchived: true`. */
  searchLinks(input: { query?: string; medium?: ShortLink["medium"]; includeArchived?: boolean }): Promise<{ links: ShortLink[] }>;
};
