interface Calendar {
  id: string;
  name: string;
  /** true for the calendar of the person who is signed in. */
  primary: boolean;
  timeZone: string;
  color: string;
}

interface CalendarEvent {
  id: string;
  title: string;
  allDay: boolean;
  /**
   * Local time with the UTC offset, for example "2026-03-05T18:30:00+01:00".
   * For all-day events only the date, for example "2026-03-09"; `end` is then the day after the last day.
   */
  start: string;
  end: string;
  location: string | null;
  status: "confirmed" | "cancelled";
  /** Whether the event blocks the time of the calendar's owner. */
  showAs: "busy" | "free";
}

interface Sitter {
  id: string;
  name: string;
  /** In euros. */
  hourlyRate: number;
  rating: number | null;
  /** Number of times this sitter has worked for your family. */
  pastBookings: number;
}

interface SitterSlot {
  /** Local date, YYYY-MM-DD. */
  date: string;
  /** Local times, HH:MM on the 24-hour clock, on the same day. */
  from: string;
  to: string;
}

declare const tools: {
  /** Lists your own calendar and the calendars that are shared with you. */
  listCalendars(input: {}): Promise<{ calendars: Calendar[] }>;

  /** Returns all events of a calendar that touch the days from `from` to `to`, by start. Both are dates (YYYY-MM-DD) and inclusive. Repeated events are returned one by one. */
  listEvents(input: { calendarId: string; from: string; to: string }): Promise<{ events: CalendarEvent[] }>;

  /** Lists the babysitters that you saved as favourites. */
  listSitters(input: {}): Promise<{ sitters: Sitter[] }>;

  /** Returns the times when a sitter can still be booked, from `from` to `to`, both inclusive (YYYY-MM-DD). At most one slot per day. */
  getSitterAvailability(input: { sitterId: string; from: string; to: string }): Promise<{ slots: SitterSlot[] }>;
};
