interface Chat {
  id: string;
  name: string;
  /** Everyone in the chat, including you. */
  members: { userId: string; displayName: string }[];
  muted: boolean;
  lastMessageAt: string;
}

interface Message {
  id: string;
  senderId: string;
  /** UTC. */
  sentAt: string;
  type: "text" | "photo" | "deleted";
  /** The text of the message, or the caption of a photo. null for a deleted message and for a photo without a caption. */
  text: string | null;
  /** Reactions as emoji, one entry per person. */
  reactions: string[];
}

declare const tools: {
  /** Lists your group chats, the most recently used first. */
  listChats(input: {}): Promise<{ chats: Chat[] }>;

  /** Returns messages of a chat, newest first, 25 per page. Pass `nextCursor` as `cursor` to get older ones; it is null at the start of the chat. */
  listMessages(input: { chatId: string; cursor?: string }): Promise<{ messages: Message[]; nextCursor: string | null }>;
};
