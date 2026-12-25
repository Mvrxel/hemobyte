interface CalendarEvent {
  id: string;
  title: string;
  /** Local time in the United Kingdom with offset, e.g. "2026-09-24T10:00:00+01:00". */
  start: string;
  end: string;
  location: string | null;
  organizerEmail: string;
  attendeeCount: number;
  status: "confirmed" | "cancelled";
}

interface Attendee {
  email: string;
  name: string;
  /** Rooms are invited like people and answer automatically. */
  kind: "person" | "room";
  /** `needsAction` means that there is no answer yet. */
  response: "needsAction" | "accepted" | "declined" | "tentative";
  /** When the answer came in, UTC. `null` without an answer. */
  respondedAt: string | null;
}

interface Person {
  employeeNumber: string;
  name: string;
  email: string;
  jobTitle: string;
  department: string;
  phone: string | null;
  /** Email of the line manager. `null` for people without one. */
  managerEmail: string | null;
}

declare const tools: {
  /** Finds events in the shared training calendar whose title contains the text, in any case. `from` and `to` are days (YYYY-MM-DD), both included. */
  searchEvents(input: { text: string; from?: string; to?: string }): Promise<{ events: CalendarEvent[] }>;

  /** Lists the attendees of an event, 25 per page, sorted by email. Pages start at 1; `nextPage` is `null` on the last page. */
  listAttendees(input: { eventId: string; page?: number }): Promise<{ attendees: Attendee[]; nextPage: number | null }>;

  /** Gets a member of staff from the directory by email. Fails if nobody has this address. */
  getPerson(input: { email: string }): Promise<Person>;
};
