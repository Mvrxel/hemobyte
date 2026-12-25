interface Group {
  id: string;
  name: string;
  /** All members, the user included. */
  memberIds: string[];
  createdAt: string;
  lastMessageAt: string;
}

interface Profile {
  userId: string;
  name: string;
  /** `true` for the user of this app. */
  isMe: boolean;
  city: string | null;
  /** IANA name of the time zone the person lives in, for example "Europe/Paris". */
  timeZone: string;
  /**
   * Time of day in which the person does not want to be disturbed, the same every day, as "HH:MM" on the 24-hour clock in
   * their own time zone. If `from` is later than `to`, the quiet hours go past midnight. `null` if the person has not set any.
   */
  quietHours: { from: string; to: string } | null;
  statusText: string | null;
}

declare const tools: {
  /** Lists the group chats that the user is a member of. */
  listGroups(input: {}): Promise<{ groups: Group[] }>;
  /** Returns the profile of one person. */
  getProfile(input: { userId: string }): Promise<Profile>;
};
