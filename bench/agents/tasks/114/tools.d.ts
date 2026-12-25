interface Conversation {
  id: string;
  subject: string;
  requesterName: string | null;
  requesterAddress: string;
  /** Names of labels. A conversation can have several. */
  labels: string[];
  /**
   * "new": nobody has replied yet. "in_progress": receipt confirmed or being worked on, the final answer is still to come.
   * "answered": the final answer was sent. "withdrawn": the sender no longer wants an answer.
   */
  status: "new" | "in_progress" | "answered" | "withdrawn";
  assignee: string | null;
  messageCount: number;
  /** When the first mail of the conversation arrived, in UTC. */
  receivedAt: string;
  /** In UTC. */
  lastMessageAt: string;
}

declare const tools: {
  /**
   * Lists the conversations in the shared mailbox information@harrowmere.example of Harrowmere Borough Council
   * (England, office time is Europe/London). Latest arrivals first, 10 per page. The first page is 1.
   */
  listConversations(input: { label?: string; status?: Conversation["status"]; page?: number }): Promise<{ conversations: Conversation[]; total: number; nextPage: number | null }>;

  /** Lists the labels that are used in the shared mailbox. */
  listLabels(input: {}): Promise<{ name: string; description: string | null }[]>;

  /** Lists the public holidays of a part of the United Kingdom for 2025 to 2027. Dates are YYYY-MM-DD. */
  getBankHolidays(input: { division: "england-and-wales" | "scotland" | "northern-ireland" }): Promise<{ date: string; title: string }[]>;
};
