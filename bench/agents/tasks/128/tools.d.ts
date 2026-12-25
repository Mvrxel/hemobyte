interface Meeting {
  id: string;
  title: string;
  /** Local start, for example 2026-04-24T19:00. */
  startsAt: string;
  place: string | null;
  chair: string;
}

interface AgendaVersion {
  /** Counts up from 1; the highest number is the newest version. */
  version: number;
  savedAt: string;
  savedBy: string;
  comment: string | null;
  /** When this version was mailed to the members, ISO date-time, or null if it never was. */
  sentToMembersAt: string | null;
}

declare const tools: {
  /** Finds meetings whose title contains the given words, upper or lower case, in order of their date. Without `query` it returns all of them. */
  findMeetings(input: { query?: string }): Promise<{ meetings: Meeting[] }>;

  /** Lists the saved versions of the agenda of a meeting, oldest first. */
  listAgendaVersions(input: { meetingId: string }): Promise<{ versions: AgendaVersion[] }>;

  /**
   * Returns one version of an agenda as plain text, as it was typed. There can be a heading and remarks around the points.
   * A point is one line: the start time as HH:MM, the title and, for most points, the speaker in round brackets at the end,
   * for example "19:10 Report on the pond (Alma Reyes)". People type by hand, so spacing and capital letters vary.
   */
  getAgenda(input: { meetingId: string; version: number }): Promise<{ meetingId: string; version: number; text: string }>;
};
