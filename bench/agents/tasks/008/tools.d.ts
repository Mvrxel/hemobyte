interface CalendarEvent {
  id: string;
  title: string;
  /** ISO date-time with offset, in the owner's time zone (Europe/Dublin). All-day events start at 00:00. */
  start: string;
  /** Same format as `start`. All-day events end at 00:00 of the following day. */
  end: string;
  allDay: boolean;
  /** Free text: an address, a room, a link, or null. */
  location: string | null;
  /** The text of the invitation as the organizer wrote or pasted it. Usually plain text, sometimes with simple HTML such as links. */
  description: string | null;
  organizer: { name: string; email: string };
  /** The owner's own answer to the invitation. Events that the owner made are "accepted". */
  myResponse: "accepted" | "tentative" | "declined" | "needsAction";
  reminderMinutes: number | null;
}

declare const tools: {
  /** Lists the events in the owner's calendar that start on one of the days from `from` to `to`, in order of their start. Both are dates (YYYY-MM-DD) in Europe/Dublin and both are included. */
  listEvents(input: { from: string; to: string }): Promise<{ events: CalendarEvent[] }>;
};
