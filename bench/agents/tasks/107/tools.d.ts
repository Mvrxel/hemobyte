interface MessageSummary {
  id: string;
  from: { name: string | null; email: string };
  subject: string;
  /** UTC, which is also the local time of the office in winter. */
  receivedAt: string;
  isRead: boolean;
  attachmentCount: number;
}

interface Message extends MessageSummary {
  to: string;
  /** Plain text as the sender wrote it. An earlier mail that the sender quotes comes last, and each of its lines starts with ">". */
  bodyText: string;
}

declare const tools: {
  /** Lists the messages in one shared inbox, newest first, 10 at a time. `after` and `before` are ISO times that limit when the message arrived. Pass `nextPageToken` as `pageToken` to get the next ones; it is null at the end. */
  listMessages(input: {
    inbox: "support" | "recall" | "spare_parts";
    after?: string;
    before?: string;
    pageToken?: string;
  }): Promise<{ messages: MessageSummary[]; nextPageToken: string | null }>;

  /** Returns one message with its full text. Throws if the id is unknown. */
  getMessage(input: { id: string }): Promise<Message>;
};
