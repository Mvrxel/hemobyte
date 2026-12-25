interface Mail {
  id: string;
  threadId: string;
  from: { name: string; email: string };
  to: { name: string; email: string }[];
  subject: string;
  /** When it was received or sent. UTC. */
  date: string;
  /**
   * The whole mail as plain text, with line breaks. An answer usually has the mail it answers below it,
   * quoted the way the sender's mail program does that: often with "> " in front of each line, sometimes only under a separating line.
   */
  text: string;
  attachments: { fileName: string; sizeBytes: number }[];
  read: boolean;
}

declare const tools: {
  /** Finds mails in one folder, newest first, 10 per page. `subject` finds mails with this text anywhere in the subject, capitals do not matter. `after` is a UTC time. The first page is 1. */
  searchMail(input: { folder: "inbox" | "sent"; subject?: string; from?: string; after?: string; page?: number }): Promise<{
    mails: Mail[];
    totalCount: number;
    nextPage: number | null;
  }>;
};
