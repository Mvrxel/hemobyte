interface MessageSummary {
  id: string;
  from: string;
  subject: string;
  /** UTC, such as "2026-06-01T07:15:00Z". */
  receivedAt: string;
  isRead: boolean;
  hasAttachments: boolean;
}

interface Message extends MessageSummary {
  to: string[];
  /**
   * Plain text of the message. Reports sent by backupcentral@rgh.example cover one server each and have one
   * "Name: value" per line, with spaces after the colon: Job, Server, Status (Success, Warning or Failed),
   * Start time and End time (dd/mm/yyyy hh:mm:ss, UK time), Duration (hh:mm:ss), Backup size (a number and MB, GB or TB)
   * and, only when the status is not Success, Details.
   */
  body: string;
}

declare const tools: {
  /** Searches a shared mailbox, newest message first, 25 per page. `query` looks for a text in the sender and the subject, ignoring case. */
  searchMessages(input: {
    /** Name of the shared mailbox, such as "service-desk". */
    mailbox: string;
    query?: string;
    /** UTC, such as "2026-06-01T07:15:00Z". */
    receivedAfter?: string;
    /** UTC, such as "2026-06-01T07:15:00Z". */
    receivedBefore?: string;
    pageToken?: string;
  }): Promise<{ messages: MessageSummary[]; nextPageToken: string | null }>;

  /** Gets one message with its full text. Does not mark it as read. */
  getMessage(input: { id: string }): Promise<Message>;
};
