/** All times in this calendar are local times of the office in Amsterdam, written as YYYY-MM-DDTHH:mm without a time zone. */

interface Person {
  id: string;
  name: string;
  email: string;
  jobTitle: string;
  /** Id of the person's calendar, for `listEvents`. */
  calendarId: string;
}

interface Room {
  id: string;
  name: string;
  floor: number;
  /** Number of people that fit in the room. */
  capacity: number;
  hasScreen: boolean;
  /** Id of the room's calendar, for `listEvents`. It holds the bookings of the room. */
  calendarId: string;
}

interface CalendarEvent {
  id: string;
  calendarId: string;
  title: string;
  /** Local time, YYYY-MM-DDTHH:mm. An all-day event starts at 00:00. */
  start: string;
  /** Local time, YYYY-MM-DDTHH:mm. An all-day event ends at 00:00 of the day after its last day. */
  end: string;
  allDay: boolean;
  /** `busy` blocks the time. `free` is only a note in the calendar and does not block it. */
  showAs: "busy" | "free";
  location: string | null;
  organizerEmail: string;
  attendeeEmails: string[];
  recurring: boolean;
}

declare const tools: {
  /** Returns the person who is signed in, for whom the assistant works. */
  getMyProfile(input: {}): Promise<Person>;

  /** Finds colleagues whose name contains the given text. Capitals do not matter. */
  searchPeople(input: { name: string }): Promise<Person[]>;

  /** Lists all meeting rooms of the office. */
  listRooms(input: {}): Promise<Room[]>;

  /** Lists the events in one calendar of a person or a room, from one day to another, both included (YYYY-MM-DD), earliest first. Recurring events are listed once for each time they take place. Fails if the calendar does not exist. */
  listEvents(input: { calendarId: string; from: string; to: string }): Promise<CalendarEvent[]>;

  /** Creates an event in the calendar of the person who is signed in, books the room if one is given, and sends an invitation to every attendee. `start` and `end` are local times, YYYY-MM-DDTHH:mm. Fails if the room is already booked in that time. */
  createEvent(input: { title: string; start: string; end: string; attendeeEmails: string[]; roomId?: string; description?: string }): Promise<CalendarEvent>;
};
