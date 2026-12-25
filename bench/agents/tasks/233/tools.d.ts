interface MyEvent {
  id: string;
  title: string;
  /** Local time in New York with offset, e.g. "2026-11-16T09:30:00-05:00". All-day events start and end at midnight. */
  start: string;
  end: string;
  allDay: boolean;
  location: string | null;
  videoLink: string | null;
  organizer: { name: string; email: string };
  /** The user's own answer to the invitation. `organizer` if the user set up the event. */
  myResponse: "organizer" | "accepted" | "tentative" | "declined" | "needsAction";
  /** Cancelled events stay in the calendar until the user removes them. */
  status: "confirmed" | "cancelled";
}

interface Colleague {
  name: string;
  email: string;
  title: string;
  office: string | null;
  /** Desk phone in E.164 form. It cannot receive text messages. */
  deskPhone: string | null;
  /** Work cell phone in E.164 form, e.g. "+12125550100". */
  mobilePhone: string | null;
}

declare const tools: {
  /** Gets the profile of the user who is asking. */
  getMyProfile(input: {}): Promise<Colleague>;

  /** Lists the events in the user's own calendar on one day (YYYY-MM-DD, New York), in order of start time. */
  listMyEvents(input: { date: string }): Promise<{ events: MyEvent[] }>;

  /** Looks up a colleague in the agency's directory by email. Fails if the address is unknown. */
  getColleague(input: { email: string }): Promise<Colleague>;

  /** Sends a text message from the agency's number. The recipient does not see who asked for it. `to` is a cell phone in E.164 form, `text` has at most 160 characters. */
  sendTextMessage(input: { to: string; text: string }): Promise<{ messageId: string; status: "queued" }>;
};
