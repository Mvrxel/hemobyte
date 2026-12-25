interface MyEvent {
  id: string;
  title: string;
  /** Local time in Dublin with offset, e.g. "2026-02-09T09:00:00+00:00". All-day events start and end at midnight. */
  start: string;
  end: string;
  allDay: boolean;
  organizer: { name: string; email: string };
  /** `true` if the user hosts the event. */
  isOrganizer: boolean;
  /** Number of invited people without the organizer. */
  attendeeCount: number;
  /** The user's answer to the invitation. `null` for events that the user hosts. */
  myResponse: "needsAction" | "accepted" | "tentative" | "declined" | null;
  visibility: "normal" | "private";
  /** Cancelled events stay in the calendar for 30 days. */
  status: "confirmed" | "cancelled";
}

declare const tools: {
  /**
   * Lists the events in the user's own calendar in order of start time, 8 per page. `from` and `to` are days in
   * Dublin (YYYY-MM-DD), both included. Pass `nextPageToken` as `pageToken` to get the next page; it is `null` on the last page.
   */
  listEvents(input: { from: string; to: string; pageToken?: string }): Promise<{ events: MyEvent[]; nextPageToken: string | null }>;

  /**
   * Cancels an event that the user hosts and sends the note to everybody invited. Fails for events of other hosts and for
   * events that are already cancelled. At busy times it fails with "Service busy, please try again"; then nothing
   * has been changed and the same call can be repeated.
   */
  cancelEvent(input: { eventId: string; note?: string }): Promise<{ id: string; status: "cancelled" }>;

  /**
   * Answers an invitation from somebody else and sends the note to the host. Fails for events that the user hosts and for
   * cancelled events. At busy times it fails with "Service busy, please try again"; then nothing has been changed
   * and the same call can be repeated.
   */
  respondToEvent(input: { eventId: string; response: "accepted" | "tentative" | "declined"; note?: string }): Promise<{ id: string; myResponse: "accepted" | "tentative" | "declined" }>;
};
