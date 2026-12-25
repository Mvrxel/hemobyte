interface Subscriber {
  id: string;
  email: string;
  name: string | null;
  /** The plan the person has now or had last. */
  plan: "free" | "monthly" | "yearly";
  subscribedAt: string;
  /** When the person cancelled a paid plan, otherwise `null`. */
  cancelledAt: string | null;
  /** End of the time that has been paid for, UTC. Can be in the past. `null` if the person has never paid. */
  paidUntil: string | null;
  emailsOpenedLast30Days: number;
}

interface ChatUser {
  id: string;
  displayName: string;
  realName: string | null;
  /** `null` only for bots. */
  email: string | null;
  role: "owner" | "admin" | "member";
  isBot: boolean;
  /** `true` if the account has been closed. */
  deactivated: boolean;
  joinedAt: string;
}

interface Channel { id: string; name: string; isPrivate: boolean; memberCount: number; topic: string | null }

declare const tools: {
  /** Lists all subscribers of the newsletter "Marsh & Hedge", oldest first, 50 per page. Pages start at 1. */
  listSubscribers(input: { page?: number }): Promise<{ subscribers: Subscriber[]; page: number; totalPages: number }>;
  /** Lists the channels of the chat workspace. Names come without "#". */
  listChannels(input: {}): Promise<{ channels: Channel[] }>;
  /** Lists the user ids of the members of a channel, at most 25 at a time. Pass `nextCursor` as `cursor` to get the next ones. */
  listChannelMembers(input: { channelId: string; cursor?: string }): Promise<{ userIds: string[]; nextCursor: string | null }>;
  /** Lists all users of the chat workspace, at most 40 at a time. Pass `nextCursor` as `cursor` to get the next ones. */
  listUsers(input: { cursor?: string }): Promise<{ users: ChatUser[]; nextCursor: string | null }>;
};
