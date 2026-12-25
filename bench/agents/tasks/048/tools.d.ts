interface Colleague {
  id: string;
  name: string;
  email: string;
  jobTitle: string;
  office: string;
  /** Time zone name, for example "Europe/London". */
  timeZone: string;
}

interface Account {
  id: string;
  name: string;
  segment: "healthcare" | "education" | "government" | "industry";
  city: string;
  country: string;
  /** Time zone name of the customer's main site, for example "Europe/Paris". */
  timeZone: string;
  ownerId: string;
  renewalDate: string | null;
}

interface CalendarEvent {
  id: string;
  title: string;
  /** True for entries that cover whole days. */
  allDay: boolean;
  /** Start in UTC, for example "2026-01-31T09:00:00Z". For all-day entries the first day as YYYY-MM-DD. */
  start: string;
  /** End in UTC. For all-day entries the day after the last day, as YYYY-MM-DD. */
  end: string;
  /** How the time is shown to others. Only `busy` and `outOfOffice` block the time; `tentative` is not confirmed yet. */
  showAs: "busy" | "outOfOffice" | "tentative" | "free";
  location: string | null;
}

declare const tools: {
  /** Returns the person who is asking. */
  getMyProfile(input: {}): Promise<Colleague>;

  /** Searches the staff directory by a part of the name. Upper and lower case do not matter. */
  searchColleagues(input: { name: string }): Promise<{ colleagues: Colleague[] }>;

  /** Searches customer accounts by a part of the name. Upper and lower case do not matter. */
  searchAccounts(input: { name: string }): Promise<{ accounts: Account[] }>;

  /** Returns all calendar entries of one colleague that touch the time between `from` and `to`, ordered by start. Both times are in UTC and end in "Z". */
  listCalendarEvents(input: { colleagueId: string; from: string; to: string }): Promise<{ events: CalendarEvent[] }>;
};
