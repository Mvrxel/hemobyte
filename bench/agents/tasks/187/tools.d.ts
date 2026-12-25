interface Calendar {
  id: string;
  name: string;
  /** The person the calendar belongs to, `null` for shared calendars such as a room. */
  owner: { name: string; email: string } | null;
  /** True for the calendar of the person who is asking. */
  isMine: boolean;
  /** IANA name of the time zone, such as "Europe/Madrid". */
  timeZone: string;
}

interface CalendarEvent {
  id: string;
  title: string;
  allDay: boolean;
  /** UTC, such as "2026-01-15T09:30:00Z". For an all-day event the first day, such as "2026-01-15". */
  start: string;
  /** UTC. For an all-day event the day after the last day. */
  end: string;
  /** "busy" blocks the time. "free" is only a reminder, and the person can be booked. */
  showAs: "busy" | "free";
  /** Cancelled events stay in the calendar and no longer block any time. */
  status: "confirmed" | "cancelled";
  location: string | null;
}

interface Candidate {
  id: string;
  name: string;
  email: string;
  appliedFor: string;
  stage: "new" | "screening" | "interview" | "offer" | "closed";
  city: string;
  /** IANA name of the time zone where the candidate lives. */
  timeZone: string;
  portfolioUrl: string | null;
}

declare const tools: {
  /** Lists the calendars that the person who is asking can see. */
  listCalendars(input: {}): Promise<Calendar[]>;

  /** Lists the events of one calendar between two days, in order of start. `from` and `to` are days (YYYY-MM-DD) in the time zone of the calendar, both included. */
  listEvents(input: { calendarId: string; from: string; to: string }): Promise<CalendarEvent[]>;

  /** Finds candidates by a part of their name, in upper or lower case. */
  searchCandidates(input: { name: string }): Promise<Candidate[]>;
};
