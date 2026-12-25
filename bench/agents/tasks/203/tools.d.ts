type Site = "basel" | "zurich";

interface EventAttendee {
  name: string;
  email: string;
  /** `true` for people who do not work for the company. */
  external: boolean;
  response: "needsAction" | "accepted" | "declined" | "tentative";
  attendance: "inPerson" | "online";
}

interface CalendarEvent {
  id: string;
  title: string;
  site: Site;
  /** Local time in Switzerland with offset, e.g. "2026-10-05T14:00:00+02:00". */
  start: string;
  end: string;
  /** `null` for meetings that take place online only. */
  room: string | null;
  /** Email of the employee who hosts the meeting. The host is not in the list of attendees. */
  organizerEmail: string;
  attendees: EventAttendee[];
  status: "confirmed" | "cancelled";
}

interface VisitorPass {
  id: string;
  visitorName: string;
  /** Typed in by the person who registered the visitor, so capitals can differ from other systems. */
  visitorEmail: string;
  site: Site;
  /** Day for which the pass is made out, YYYY-MM-DD. */
  validOn: string;
  /** `requested`: registered, will be printed on the day. `issued`: printed. `cancelled`: no longer valid. */
  status: "requested" | "issued" | "cancelled";
  licensePlate: string | null;
}

interface Employee {
  id: string;
  name: string;
  email: string;
  department: string;
  /** Internal extension, four digits. */
  extension: string | null;
  mobile: string | null;
}

interface Contact {
  email: string;
  name: string;
  company: string;
  jobTitle: string | null;
}

declare const tools: {
  /** Lists the meetings at a site on one day (YYYY-MM-DD) in order of start time, 10 per page. Pages start at 1; `nextPage` is `null` on the last page. */
  listEvents(input: { site: Site; date: string; page?: number }): Promise<{ events: CalendarEvent[]; nextPage: number | null }>;

  /** Lists the visitor passes for a site and a day (YYYY-MM-DD), whatever their status. */
  listVisitorPasses(input: { site: Site; date: string }): Promise<{ passes: VisitorPass[] }>;

  /** Gets an employee from the staff directory by email. Fails if there is no such employee. */
  getEmployee(input: { email: string }): Promise<Employee>;

  /** Looks up an outside contact by email in the address book. `contact` is `null` if the address is not known. */
  findContact(input: { email: string }): Promise<{ contact: Contact | null }>;
};
