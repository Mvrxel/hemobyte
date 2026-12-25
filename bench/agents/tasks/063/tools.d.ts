interface MailSummary {
  id: string;
  from: { name: string | null; address: string };
  subject: string;
  /** UTC, such as 2026-02-16T07:41:00Z */
  receivedAt: string;
  /** The first 80 characters of the text. */
  snippet: string;
  unread: boolean;
}

interface Mail {
  id: string;
  from: { name: string | null; address: string };
  to: string[];
  subject: string;
  /** UTC, such as 2026-02-16T07:41:00Z */
  receivedAt: string;
  /** The whole message as plain text, lines separated by "\n". */
  body: string;
  attachments: { fileName: string; sizeKb: number }[];
}

declare const tools: {
  /** Searches the inbox, newest first. `subject` and `from` match any part and ignore upper and lower case. `since` is a date (YYYY-MM-DD) and that day is included. Returns at most `limit` mails, 50 if not given. */
  searchMail(input: { subject?: string; from?: string; since?: string; limit?: number }): Promise<{ mails: MailSummary[] }>;

  /** Returns one mail with its full text. */
  getMail(input: { id: string }): Promise<Mail>;
};
