interface MailSummary {
  id: string;
  from: { name: string; address: string };
  to: { name: string; address: string }[];
  subject: string;
  /** The first 100 characters of the text. */
  snippet: string;
  /** UTC. */
  sentAt: string;
  hasAttachments: boolean;
  isFlagged: boolean;
}

interface Attachment {
  id: string;
  fileName: string;
  contentType: string;
  sizeBytes: number;
  /** True for pictures that are part of the text, such as a logo in a signature. */
  isInline: boolean;
}

interface Mail extends MailSummary {
  bodyText: string;
  attachments: Attachment[];
}

declare const tools: {
  /**
   * Searches the shared mailbox of the purchasing department, newest first.
   * `query`: every word must occur in the subject, the text or a file name; upper and lower case are the same.
   * `from`: a part of the sender's name or address. `after` and `before` are ISO dates or times in UTC.
   * `limit` is 25 if it is left out, and 100 at most.
   */
  searchMail(input: { query?: string; from?: string; after?: string; before?: string; limit?: number }): Promise<MailSummary[]>;

  /** Gets one mail with its full text and the list of its attachments. */
  getMail(input: { id: string }): Promise<Mail>;
};
