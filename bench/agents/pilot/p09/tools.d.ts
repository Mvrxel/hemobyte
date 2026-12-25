interface Channel {
  id: string;
  /** Name without the leading #. */
  name: string;
  topic: string | null;
  memberCount: number;
  archived: boolean;
}

interface Message {
  id: string;
  channelId: string;
  /** User id of the person who wrote the message. */
  authorId: string;
  /** UTC, for example 2026-01-20T10:15:00Z. */
  sentAt: string;
  text: string;
  /** User ids of the people tagged with @ in the text, each once. Empty when nobody is tagged. */
  mentions: string[];
  replyCount: number;
}

interface User {
  id: string;
  fullName: string;
  /** The name that is shown after the @. */
  displayName: string;
  email: string;
  jobTitle: string | null;
  active: boolean;
}

declare const tools: {
  /** Lists all channels of the workspace, also archived ones. */
  listChannels(input: {}): Promise<Channel[]>;

  /** Lists the messages of a channel, newest first, 15 per page. `after` and `before` limit the result to messages sent after and before those times (UTC, same format as `sentAt`). To get the next page, call again with `cursor` set to the `nextCursor` of the last page; it is `null` on the last page. */
  listMessages(input: { channelId: string; after?: string; before?: string; cursor?: string }): Promise<{ messages: Message[]; nextCursor: string | null }>;

  /** Returns one user. Fails if the id does not exist. */
  getUser(input: { userId: string }): Promise<User>;
};
