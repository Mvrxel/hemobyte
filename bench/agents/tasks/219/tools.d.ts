interface Mail {
  id: string;
  from: { name: string | null; email: string };
  subject: string;
  /** UTC. */
  receivedAt: string;
  labels: string[];
  read: boolean;
  /** The whole mail as plain text, with line breaks. */
  text: string;
}

interface Chat {
  id: string;
  /** Number of the other person in international form without spaces, for example "+447700900000". */
  phone: string;
  /** Name in the user's address book, or `null` if the number is not saved. */
  contactName: string | null;
  /** Last message in the chat, from either side, UTC. */
  lastMessageAt: string;
  /** Last message that the other person has sent, UTC. `null` if they have never written. */
  lastIncomingAt: string | null;
  lastIncomingText: string | null;
  unreadCount: number;
  muted: boolean;
}

declare const tools: {
  /**
   * Lists mails in the user's mailbox, newest first, at most 10 per page. With `label`, only mails with exactly that label.
   * `nextPage` is `null` on the last page. The text is as the sender wrote it; the user lives in the UK, and people there type phone numbers with or without the country code, spaces, dashes or brackets.
   */
  listMails(input: { label?: string; page?: number }): Promise<{ mails: Mail[]; nextPage: number | null }>;
  /** Lists all one-to-one chats of the user, the one with the latest message first. */
  listChats(input: {}): Promise<{ chats: Chat[] }>;
};
