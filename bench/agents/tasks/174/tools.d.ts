interface Person {
  id: string;
  displayName: string;
  email: string;
  jobTitle: string | null;
  office: string;
  /** IANA name, such as "Europe/London". */
  timeZone: string;
  presence: "available" | "busy" | "away" | "offline";
}

declare const tools: {
  /** Gets the profile of the user who is signed in. */
  getMyProfile(input: {}): Promise<Person>;

  /** Finds colleagues by name or a part of it. Case and accents make no difference. Returns at most 10 people. */
  findPeople(input: { name: string }): Promise<Person[]>;

  /**
   * Schedules a direct chat message from the user to one colleague.
   * `sendAt` is in UTC, such as "2026-12-24T07:30:00Z", and must lie in the future.
   */
  scheduleMessage(input: { recipientId: string; text: string; sendAt: string }): Promise<{ scheduledMessageId: string; recipientId: string; sendAt: string }>;
};
