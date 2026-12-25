interface MinutesInfo {
  id: string;
  /** For example "Committee meeting February 2026". */
  title: string;
  /** Day of the meeting, for example "2026-02-10". */
  meetingDate: string;
  writtenBy: string;
  status: "draft" | "approved";
}

declare const tools: {
  /** Lists the minutes of all committee meetings of the club, newest meeting first, without their text. */
  listMinutes(input: {}): Promise<MinutesInfo[]>;

  /**
   * Returns one set of minutes. `text` is plain text with line breaks, written in the club's template.
   * There, every to-do has its own line. It starts with "[ ]" if it is open or "[x]" if it is done.
   * Then come the name or names, a colon, the task and, if a date was agreed, that date in brackets at the end of the line:
   * "[ ] Raj and Moira: count the life jackets (by 6 Mar)".
   * Months have three letters. The year is not written, it is the year of the meeting.
   */
  getMinutes(input: { id: string }): Promise<MinutesInfo & { text: string }>;
};
