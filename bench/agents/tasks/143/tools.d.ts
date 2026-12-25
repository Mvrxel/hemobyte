interface Interview {
  id: string;
  vacancy: { reference: string; title: string };
  candidate: string;
  /** Local time in the United Kingdom with offset, e.g. "2026-04-27T09:30:00+01:00". */
  start: string;
  end: string;
  room: string;
  panelId: string;
  /** `withdrawn` means that the candidate has pulled out and the interview does not take place. */
  status: "scheduled" | "withdrawn" | "completed";
}

interface PanelMember {
  name: string;
  email: string;
  role: "chair" | "member" | "hr";
  /** External members come from other institutions. Their calendars cannot be read. */
  external: boolean;
}

interface CalendarEntry {
  id: string;
  /** `null` for private entries. */
  title: string | null;
  allDay: boolean;
  /** Local time in the United Kingdom with offset. For all-day entries the first day, YYYY-MM-DD. */
  start: string;
  /** Local time in the United Kingdom with offset. For all-day entries the last day, YYYY-MM-DD, included. */
  end: string;
  /** How the time shows to others. `free` entries are only notes, `outOfOffice` means that the person is away. */
  showAs: "free" | "tentative" | "busy" | "outOfOffice";
  /** Id of the interview, if the recruitment system has put this entry into the calendar. Otherwise `null`. */
  interviewId: string | null;
}

declare const tools: {
  /** Lists the job interviews on one day (YYYY-MM-DD) in order of start time, for all vacancies. */
  listInterviews(input: { date: string }): Promise<{ interviews: Interview[] }>;

  /** Gets the members of an interview panel. */
  getPanel(input: { panelId: string }): Promise<{ id: string; name: string; members: PanelMember[] }>;

  /** Gets all entries in a colleague's calendar that touch the given day (YYYY-MM-DD). Fails for people outside the university. */
  getCalendar(input: { email: string; date: string }): Promise<{ email: string; entries: CalendarEntry[] }>;
};
