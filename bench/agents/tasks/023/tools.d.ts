interface MinutesInfo {
  id: string;
  /** Full name of the committee, e.g. "Fleet Renewal Steering Committee". */
  committee: string;
  /** Day of the meeting, YYYY-MM-DD. */
  meetingDate: string;
  status: "draft" | "approved";
  minuteTaker: string;
  /** Last edit, UTC. */
  updatedAt: string;
}

interface Minutes extends MinutesInfo {
  /**
   * The minutes as plain text, one paragraph per line. Action items follow the house template, each on a
   * line of its own: `ACTION <owner>: <task> (by <day> <month>)`, for example
   * `ACTION Jane Smith: Send the revised plan to the board (by 4 June)`. The bracket with the deadline is
   * missing when no deadline was agreed. Deadlines are written without the year and lie after the meeting.
   */
  text: string;
}

declare const tools: {
  /**
   * Lists the minutes in the committee archive, newest meeting first. `query` finds committees whose name contains
   * all the given words, in any case. `from` and `to` are meeting days (YYYY-MM-DD), both included.
   */
  listMinutes(input: { query?: string; from?: string; to?: string }): Promise<{ minutes: MinutesInfo[] }>;

  /** Gets one set of minutes with its full text. Fails if the id does not exist. */
  getMinutes(input: { id: string }): Promise<Minutes>;
};
