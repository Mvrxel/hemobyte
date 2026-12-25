interface Address {
  name: string;
  address: string;
}

interface MailSummary {
  id: string;
  /** The same for a mail and all replies to it. */
  conversationId: string;
  from: Address;
  to: Address[];
  cc: Address[];
  subject: string;
  /** The first words of the text. */
  preview: string;
  /** UTC. */
  sentAt: string;
}

interface Mail extends MailSummary {
  bodyText: string;
  /** True for mails that a mailbox sends by itself, such as out-of-office replies. */
  isAutoReply: boolean;
}

interface Person {
  id: string;
  displayName: string;
  jobTitle: string | null;
  faculty: string | null;
  officePhone: string | null;
  mobilePhone: string | null;
  primaryAddress: string;
  /** Other addresses of the same mailbox. People can send from any of them. */
  aliases: string[];
}

declare const tools: {
  /**
   * Searches a folder of the user's mailbox, newest first, 20 mails per page. The first page is 1.
   * `query` finds mails with all of its words in the subject or the text; upper and lower case are the same.
   */
  searchMail(input: { folder: "inbox" | "sent"; query?: string; sentFrom?: string; sentTo?: string; page?: number }): Promise<{ mails: MailSummary[]; nextPage: number | null }>;

  /** Gets all mails of a conversation, sent and received, oldest first. */
  getConversation(input: { conversationId: string }): Promise<Mail[]>;

  /** Looks up people in the university directory by mail address, at most 10 addresses per call. Addresses that nobody has are left out of the result. */
  lookUpPeople(input: { addresses: string[] }): Promise<Person[]>;
};
