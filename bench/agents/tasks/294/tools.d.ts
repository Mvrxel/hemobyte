interface MessageSummary {
  id: string;
  from: { name: string | null; address: string };
  subject: string;
  /** UTC. */
  receivedAt: string;
  isRead: boolean;
  preview: string;
}

interface Message extends MessageSummary {
  /**
   * The parts of the mail as plain text. A normal mail has one part of type "text/plain".
   * A mail about a delivery problem also has a part of type "message/delivery-status". It holds the standard delivery report
   * with a first block about the server and then one block for each recipient, with an empty line between blocks. A recipient's
   * block has the lines `Final-Recipient` (such as "rfc822; name@host.example"), `Action` ("failed" or "delayed"), `Status`
   * and `Diagnostic-Code`. Long lines go on in the next line, which then starts with spaces.
   */
  parts: { contentType: string; text: string }[];
}

declare const tools: {
  /**
   * Lists the mails in the user's inbox, newest first, 25 per page. The first page is 1.
   * `from` is a part of the sender's address, in upper or lower case. `receivedFrom` is a time or date in UTC.
   * Mails about delivery problems come from a mail server, with an address that starts with "mailer-daemon@" or "postmaster@".
   */
  listInbox(input: { from?: string; receivedFrom?: string; page?: number }): Promise<{ messages: MessageSummary[]; nextPage: number | null }>;

  /** Gets one mail with its full text. */
  getMessage(input: { id: string }): Promise<Message>;
};
