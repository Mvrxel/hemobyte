interface ChoirEvent {
  id: string;
  type: "rehearsal" | "concert" | "committee" | "social";
  title: string;
  /** Start in UTC, for example 2026-09-29T17:30:00Z. */
  startUtc: string;
  /** End in UTC. */
  endUtc: string;
  /** Time zone of the place where it happens. All events of this choir are in Europe/Vienna. */
  timeZone: string;
  venue: { name: string; address: string };
  status: "confirmed" | "cancelled";
  /** Remark by the person who planned it, for the committee only. */
  internalNote: string | null;
}

interface ChatGroup {
  id: string;
  name: string;
  memberCount: number;
  /** False if only administrators may write there. */
  canPost: boolean;
}

declare const tools: {
  /** Lists the choir's events that take place on the days from `from` to `to`, earliest first, cancelled ones too. Both are local dates (YYYY-MM-DD) and both are included. */
  listEvents(input: { from: string; to: string }): Promise<{ events: ChoirEvent[] }>;

  /** Lists the chat groups the user belongs to. */
  listGroups(input: {}): Promise<{ groups: ChatGroup[] }>;

  /** Posts a message in a chat group in the user's name. Plain text with line breaks. Everybody in the group gets a notification. */
  postMessage(input: { groupId: string; text: string }): Promise<{ messageId: string; postedAt: string }>;
};
