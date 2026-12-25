interface ChatMessage {
  id: string;
  channelName: string;
  author: { id: string; displayName: string };
  text: string;
  postedAt: string;
  replyCount: number;
  /** `emoji` is the short name, such as "thumbsup", "heart", or "one", "two", "three" for the number emojis 1️⃣, 2️⃣, 3️⃣. */
  reactions: { emoji: string; count: number; userIds: string[] }[];
}

interface Member {
  id: string;
  displayName: string;
  jobTitle: string | null;
  /** True for apps that post in the channel. */
  isBot: boolean;
}

declare const tools: {
  /**
   * Searches chat messages, newest first. `query`: every word must occur in the text; upper and lower case are the same.
   * `channelName` is without the leading #. With `onlyMine` it finds only messages that the user wrote. `limit` is 20 if it is left out.
   */
  searchMessages(input: { query?: string; channelName?: string; onlyMine?: boolean; limit?: number }): Promise<ChatMessage[]>;

  /** Lists everybody who is in a channel, the user included. */
  listChannelMembers(input: { channelName: string }): Promise<Member[]>;
};
