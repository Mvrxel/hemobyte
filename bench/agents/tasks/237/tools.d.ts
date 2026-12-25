interface Market {
  /** For example "de" or "us". */
  code: string;
  name: string;
  /** Time zone that the social media team of this market plans in, as an IANA name such as "Europe/Madrid". */
  timeZone: string;
  language: string;
  contactEmail: string;
}

interface SocialPost {
  id: string;
  marketCode: string;
  network: "instagram" | "facebook" | "linkedin" | "x";
  text: string;
  campaign: string | null;
  /** When the post goes out, in UTC. */
  scheduledAt: string;
  /** Only posts with the status "scheduled" go out by themselves. A draft has a planned time but still needs approval. */
  status: "draft" | "scheduled" | "published" | "cancelled";
  createdBy: string;
}

declare const tools: {
  /** Lists the markets that our social media accounts belong to. */
  listMarkets(input: {}): Promise<{ markets: Market[] }>;

  /** Lists posts whose scheduled day lies between `from` and `to` (UTC dates as YYYY-MM-DD, both days included), earliest first, 20 at a time. Pass `nextCursor` as `cursor` to get the next ones; it is `null` at the end. */
  listPosts(input: { from: string; to: string; marketCode?: string; cursor?: string | null }): Promise<{ posts: SocialPost[]; nextCursor: string | null }>;
};
