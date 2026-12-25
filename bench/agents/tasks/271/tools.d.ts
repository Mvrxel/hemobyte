interface Review {
  id: string;
  store: "apple" | "google";
  author: string;
  /** 1 to 5. */
  stars: number;
  /** Null if the person gave only stars. */
  title: string | null;
  /** Null if the person gave only stars. In the language of the author. */
  text: string | null;
  language: string;
  appVersion: string | null;
  /** UTC. */
  postedAt: string;
  /** Your public answer, or null if there is none. */
  reply: { text: string; repliedAt: string } | null;
}

declare const tools: {
  /** Lists the reviews of your app Saldo from both app stores, newest first, 20 per page, starting with page 1. With `stars`, only reviews with one of these ratings. */
  listReviews(input: { stars?: number[]; store?: Review["store"]; page?: number }): Promise<{ reviews: Review[]; totalCount: number; nextPage: number | null }>;
};
