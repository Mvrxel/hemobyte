interface Enquiry {
  id: string;
  names: string;
  email: string;
  /** Moment at which the enquiry form was sent, in UTC. */
  receivedAt: string;
  /** Day of the wedding, `null` if the couple has not set one yet. */
  weddingDate: string | null;
  venue: string | null;
  status: "new" | "answered" | "booked" | "declined" | "spam";
  /** Links the enquiry to the website statistics. `null` if the person did not accept cookies. */
  visitorId: string | null;
}

interface Visitor {
  visitorId: string;
  /** Moment of the first visit to the website, in UTC. */
  firstVisitAt: string;
  /** Where the first visit came from: "google", "instagram", "pinterest", "direct" (address typed in or unknown), or the address of the site with the link. */
  firstSource: string;
  visits: number;
  pagesSeen: number;
  device: "phone" | "tablet" | "desktop";
}

declare const tools: {
  /** Lists enquiries by the day they came in, newest first, 20 per page. `from` and `to` are days ("YYYY-MM-DD"), both included. The first page is 1. */
  listEnquiries(input: { from?: string; to?: string; page?: number }): Promise<{ enquiries: Enquiry[]; nextPage: number | null; total: number }>;
  /** Visit history of one visitor of the website. `visitor` is `null` if the history was deleted at the person's request. */
  getVisitor(input: { visitorId: string }): Promise<{ visitor: Visitor | null }>;
};
