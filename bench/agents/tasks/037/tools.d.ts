interface MailMessage {
  id: string;
  threadId: string;
  /** "in" is mail that you received, "out" is mail that you sent. Both are kept in the folder of the conversation. */
  direction: "in" | "out";
  /** Name of the sender as set in the sender's mail program. */
  fromName: string;
  fromEmail: string;
  toEmail: string;
  subject: string;
  /** The message as plain text, as the sender typed it. Phone numbers are US numbers in whatever style the sender uses. */
  body: string;
  /** UTC, ISO 8601. */
  sentAt: string;
  attachments: string[];
}

declare const tools: {
  /** Lists the messages in a mail folder, newest first, 10 per page. `folder` is the name of the folder as shown in the mailbox. `nextPage` is `null` on the last page. */
  listMessages(input: { folder: string; page?: number }): Promise<{ messages: MailMessage[]; nextPage: number | null }>;
};
