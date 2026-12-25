interface Conversation {
  id: string;
  /** Short number that is shown in the mailbox. */
  number: number;
  subject: string;
  /**
   * "active": in the inbox. "pending": the office has answered and waits for the member.
   * "closed": finished. "spam": sorted out as junk.
   */
  status: "active" | "pending" | "closed" | "spam";
  customer: { name: string; email: string; membershipNumber: string | null };
  /** Who in the office looks after it, or null if nobody has taken it yet. */
  assignee: string | null;
  /** When the first message came in. UTC. */
  createdAt: string;
  /** When the oldest message that has not been answered yet came in. UTC. Null if the last word was the office's or the conversation is closed. */
  waitingSince: string | null;
  messageCount: number;
  tags: string[];
}

declare const tools: {
  /** Lists the conversations in the office mailbox, the most recently created first, 15 per page. The first page is 1. */
  listConversations(input: { status?: Conversation["status"]; assignee?: string; page?: number }): Promise<{
    conversations: Conversation[];
    page: number;
    totalPages: number;
  }>;
};
