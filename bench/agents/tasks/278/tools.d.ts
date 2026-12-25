interface FormResponse {
  id: string;
  submittedAt: string;
  name: string;
  /** As the person typed it, so upper and lower case vary. */
  email: string;
  phone: string | null;
  /** How many people come along, the person who filled in the form included. */
  groupSize: number;
  bringsTools: boolean;
  comment: string | null;
}

interface Guest {
  email: string;
  /** Null if the calendar knows only the address. */
  name: string | null;
  response: "accepted" | "tentative" | "declined" | "needsAction";
}

interface CalendarEvent {
  id: string;
  title: string;
  /** Local start with offset, for example 2026-06-13T10:00:00+01:00. */
  start: string;
  end: string;
  location: string | null;
  guests: Guest[];
}

declare const tools: {
  /** Returns all responses to one of the user's forms, oldest first. `title` is the title of the form. People can send a form more than once; every response is kept. */
  getFormResponses(input: { title: string }): Promise<{ formId: string; title: string; responses: FormResponse[] }>;

  /** Lists the events in the user's calendar that start on one of the days from `from` to `to` (YYYY-MM-DD, both included), earliest first, with everyone who is invited. */
  listEvents(input: { from: string; to: string }): Promise<{ events: CalendarEvent[] }>;
};
