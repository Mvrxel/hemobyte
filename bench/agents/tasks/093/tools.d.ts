interface Contact {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  status: "lead" | "customer" | "supplier";
  notes: string | null;
}

interface Calendar {
  id: string;
  name: string;
  /** False for calendars that somebody else publishes, such as public holidays. */
  mine: boolean;
  /** Time zone of the calendar, such as "America/Halifax". */
  timeZone: string;
}

interface CalendarEvent {
  id: string;
  title: string;
  /** All-day events have a date, YYYY-MM-DD. Others have local time with the offset from UTC, such as 2026-01-19T08:00:00-04:00. */
  start: string;
  /** Same form as `start`. For all-day events this is the last day of the event. */
  end: string;
  allDay: boolean;
  /** False for entries that do not take up any time, such as birthdays and reminders. */
  busy: boolean;
  /** Cancelled events stay in the list. */
  status: "confirmed" | "tentative" | "cancelled";
  location: string | null;
}

declare const tools: {
  /** Finds contacts whose name contains the given text. Upper and lower case do not matter. */
  findContacts(input: { name: string }): Promise<{ contacts: Contact[] }>;

  /** Lists the calendars that are shown in the app. */
  listCalendars(input: {}): Promise<{ calendars: Calendar[] }>;

  /** Lists the events of one calendar from the day `from` to the day `to`, both included, in order of start. Days are YYYY-MM-DD in the time zone of the calendar. */
  listEvents(input: { calendarId: string; from: string; to: string }): Promise<{ events: CalendarEvent[] }>;

  /** Saves a mail as a draft. Nothing is sent. */
  createDraft(input: { to: string; subject: string; body: string }): Promise<{ draftId: string }>;
};
