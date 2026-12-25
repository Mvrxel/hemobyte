interface ChatMessage {
  id: string;
  /** Time of sending, UTC. */
  sentAt: string;
  senderName: string;
  kind: "text" | "photo" | "voice" | "system";
  /** The text, or the caption of a photo. `null` for voice messages and photos without a caption. */
  text: string | null;
  replyToId: string | null;
  reactions: { emoji: string; count: number }[];
}

declare const tools: {
  /**
   * Reads the group chat "St Anne's Community Choir", which this assistant is a member of. Returns all messages
   * sent at or after `since` (ISO date or time, UTC), oldest first. Without `since` it returns the last 30 days.
   */
  readChat(input: { since?: string }): Promise<{ chatName: string; memberCount: number; messages: ChatMessage[] }>;
};
