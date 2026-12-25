interface Gig {
  id: string;
  /** Day of the gig, "YYYY-MM-DD". */
  date: string;
  venue: string;
  town: string;
  /** Local time in 24-hour form, for example "19:30". */
  doorsAt: string;
  startsAt: string;
  status: "onSale" | "soldOut" | "cancelled";
  ticketUrl: string;
  /** Fee agreed with the venue, in pounds. `null` for a share of the ticket sales. */
  fee: number | null;
  notes: string | null;
}

interface Post {
  id: string;
  channels: ("facebook" | "instagram")[];
  text: string;
  publishAt: string;
  status: "scheduled";
}

declare const tools: {
  /** Lists the band's gigs in order of date, past ones too. `from` and `to` are days ("YYYY-MM-DD"), both included. */
  listGigs(input: { from?: string; to?: string }): Promise<{ gigs: Gig[] }>;
  /** Schedules one post on one or more channels. `publishAt` is day and time on the local clock in the UK, for example "2026-09-14T18:00". */
  createPost(input: { channels: ("facebook" | "instagram")[]; text: string; publishAt: string; imageUrl?: string }): Promise<Post>;
};
