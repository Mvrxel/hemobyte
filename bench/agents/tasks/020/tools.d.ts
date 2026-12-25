interface Message {
  id: string;
  mailbox: "orders" | "returns" | "complaints";
  from: { name: string | null; address: string };
  subject: string;
  /** Plain text, with line breaks. Quoted text of earlier messages starts with "> ". */
  body: string;
  /** UTC, for example "2026-10-19T06:58:12Z". */
  receivedAt: string;
  read: boolean;
  attachments: { fileName: string; sizeKb: number }[];
}

declare const tools: {
  /**
   * Lists the messages in one of the shared mailboxes of customer service, oldest first.
   * `receivedFrom` (inclusive) and `receivedTo` (exclusive) are UTC times such as "2026-10-19T00:00:00Z".
   */
  listMessages(input: {
    mailbox: Message["mailbox"];
    receivedFrom?: string;
    receivedTo?: string;
    unreadOnly?: boolean;
  }): Promise<{ messages: Message[] }>;
};
