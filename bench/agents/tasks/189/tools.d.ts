interface MailConversation {
  id: string;
  subject: string;
  customerEmail: string;
  /** When the customer's first mail came in, UTC. */
  receivedAt: string;
  status: "open" | "closed" | "spam";
  tags: string[];
  /** The teammate who looks after the conversation now. */
  assigneeId: string | null;
  /** When somebody in the team first answered, UTC. `null` if nobody has answered. Automatic replies do not count. */
  firstReplyAt: string | null;
  /** The teammate who wrote the first answer. */
  firstReplyById: string | null;
  messageCount: number;
}

interface Teammate {
  id: string;
  name: string;
  email: string;
  /** `false` for people who have left the team. */
  active: boolean;
}

declare const tools: {
  /**
   * Lists the conversations of the shared mailbox support@teekontor-nord.de by the day they came in, oldest first,
   * at most 30 at a time. `receivedFrom` and `receivedTo` are dates such as "2026-01-31" (UTC), and both days are included.
   * Pass `nextCursor` as `cursor`, with the same dates, to get the next ones.
   */
  listMailConversations(input: { receivedFrom: string; receivedTo: string; cursor?: string }): Promise<{ conversations: MailConversation[]; nextCursor: string | null }>;
  /** Lists everyone who has or had access to the shared mailbox. */
  listTeammates(input: {}): Promise<{ teammates: Teammate[] }>;
  /** Posts a message in a channel of the team chat, such as "#general". Line breaks are kept. Fails if there is no such channel. */
  postMessage(input: { channel: string; text: string }): Promise<{ messageId: string }>;
};
