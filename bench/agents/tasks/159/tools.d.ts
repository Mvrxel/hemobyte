interface Conversation {
  id: string;
  customerName: string;
  /** Who wrote the first message. */
  startedBy: "customer" | "shop";
  /** Local time of the shop, with offset, for example "2026-01-05T09:14:00+01:00". */
  startedAt: string;
  lastMessageAt: string;
  channel: "website" | "whatsapp" | "instagram";
  status: "open" | "closed" | "spam";
  firstMessage: string;
  messageCount: number;
}

declare const tools: {
  /**
   * Lists the conversations of the shop chat that were started from `startedFrom` to `startedTo`, oldest first,
   * 100 per page. Both are dates such as "2026-01-31", in the shop's local time, and both days are included.
   */
  listConversations(input: { startedFrom: string; startedTo: string; page?: number }): Promise<{ conversations: Conversation[]; totalCount: number; nextPage: number | null }>;
};
