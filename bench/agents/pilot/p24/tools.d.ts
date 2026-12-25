interface Address {
  name: string | null;
  email: string;
}

interface Email {
  id: string;
  /** A mail and all replies to it have the same thread id. */
  threadId: string;
  /** inbox: received. sent: sent by the user. */
  folder: "inbox" | "sent";
  from: Address;
  to: Address[];
  cc: Address[];
  subject: string;
  /** Plain text. */
  body: string;
  /** Date and time in UTC, for example "2026-02-19T09:42:00Z". */
  sentAt: string;
  /** True for out-of-office replies and other mails that were sent automatically. */
  automatic: boolean;
  hasAttachments: boolean;
}

interface Channel {
  id: string;
  /** Without the leading "#". */
  name: string;
  topic: string | null;
  memberCount: number;
}

interface ChatMessage {
  id: string;
  channelId: string;
  userId: string;
  /** message: written by the user. join: the user joined the channel, `text` is empty. */
  type: "message" | "join";
  text: string;
  /** Date and time in UTC, for example "2026-02-19T09:50:00Z". */
  postedAt: string;
  /** Id of the message that this one replies to, or null. */
  replyTo: string | null;
}

interface ChatUser {
  id: string;
  /** Short name shown in the chat. */
  displayName: string;
  fullName: string;
  /** Work email address, null for bots. Same address as in the mail system. */
  email: string | null;
  jobTitle: string | null;
  isBot: boolean;
}

declare const tools: {
  /** Searches the user's own mailbox, newest first, 25 mails per page. `query` finds mails that have all its words in the subject or body; upper and lower case do not matter. `sentFrom` and `sentTo` are dates in UTC (YYYY-MM-DD), both inclusive. Pages start at 1; `nextPage` is null on the last page. */
  searchEmails(input: {
    query?: string;
    folder?: Email["folder"];
    sentFrom?: string;
    sentTo?: string;
    page?: number;
  }): Promise<{ emails: Email[]; nextPage: number | null }>;

  /** Returns all mails of a thread, received and sent, oldest first. */
  getEmailThread(input: { threadId: string }): Promise<{ threadId: string; emails: Email[] }>;

  /** Lists the chat channels that the user is a member of. */
  listChannels(input: {}): Promise<{ channels: Channel[] }>;

  /** Lists what was posted in a channel, replies included, newest first, 15 per page. `since` is a date and time in UTC like `postedAt`; older messages are left out. Pass `nextCursor` as `cursor` to get the next page; it is null on the last page. */
  listChannelMessages(input: {
    channelId: string;
    since?: string;
    cursor?: string;
  }): Promise<{ messages: ChatMessage[]; nextCursor: string | null }>;

  /** Lists all users of the company chat. */
  listChatUsers(input: {}): Promise<{ users: ChatUser[] }>;
};
