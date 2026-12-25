interface ChatMessage {
  id: string;
  channelId: string;
  channelName: string;
  /** Id of the message that started the thread. The same as `id` if the message is not a reply. */
  threadId: string;
  author: { id: string; displayName: string };
  text: string;
  /** UTC. */
  sentAt: string;
  editedAt: string | null;
  reactions: { emoji: string; userIds: string[] }[];
  link: string;
}

declare const tools: {
  /** Gets the user who is signed in. `timeZone` is an IANA name. */
  getMe(input: {}): Promise<{ id: string; displayName: string; department: string; timeZone: string }>;

  /**
   * Searches the messages of all channels the user is in, replies in threads included. Newest first, 20 per page, the first page is 1.
   * `mentions` is a user id and finds messages that name this user with an @; messages to a whole channel do not count.
   * `sentFrom` (included) and `sentBefore` (not included) are times in UTC.
   */
  searchMessages(input: { mentions?: string; authorId?: string; channelId?: string; sentFrom?: string; sentBefore?: string; page?: number }): Promise<{ messages: ChatMessage[]; nextPage: number | null }>;

  /** Gets a thread: the message that started it and all replies, oldest first. */
  getThread(input: { threadId: string }): Promise<ChatMessage[]>;
};
