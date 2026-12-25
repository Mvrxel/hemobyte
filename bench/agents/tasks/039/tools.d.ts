interface Address { name: string | null; email: string }

interface ThreadSummary {
  id: string;
  subject: string;
  participants: Address[];
  messageCount: number;
  /** UTC. */
  firstMessageAt: string;
  /** UTC. */
  lastMessageAt: string;
  labels: string[];
}

interface Email {
  id: string;
  threadId: string;
  /** UTC. */
  sentAt: string;
  from: Address;
  to: Address[];
  cc: Address[];
  subject: string;
  /**
   * The whole mail as plain text. Each line of a quoted older mail starts with ">", and above the quote there is
   * a line such as "On 3 Feb 2026 at 10:12, Ann Lee wrote:". New text can stand above, below or between quoted
   * lines. A signature, if there is one, comes after a line that has only "--" on it (sometimes with a space after it).
   */
  text: string;
  attachments: { fileName: string; sizeBytes: number }[];
}

declare const tools: {
  /**
   * Searches the mailbox of Catherine Bell. Finds threads in which every word of `query` occurs somewhere in the
   * subject, the names and addresses, or the text; upper and lower case do not matter. Most recent thread first, at most 20.
   */
  searchThreads(input: { query: string }): Promise<{ threads: ThreadSummary[] }>;
  /** Returns one thread with all its mails, newest first. */
  getThread(input: { threadId: string }): Promise<{ id: string; subject: string; messages: Email[] }>;
};
