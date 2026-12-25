interface Interview {
  id: string;
  jobTitle: string;
  candidate: {
    id: string;
    fullName: string;
    /** Mobile number in international format, `null` if the candidate gave none. */
    mobile: string | null;
    email: string;
  };
  panel: { employeeId: string; fullName: string }[];
  /** Start in Oslo time with offset, for example "2026-05-20T09:00:00+02:00". */
  startsAt: string;
  durationMinutes: number;
  /** Meeting room, or "Video call". */
  location: string;
  status: "scheduled" | "completed" | "cancelled";
}

declare const tools: {
  /** Lists the interviews of the whole company that start in the given period, sorted by start. `from` and `to` are dates in Oslo time (YYYY-MM-DD), both included. */
  listInterviews(input: { from: string; to: string }): Promise<{ interviews: Interview[] }>;

  /**
   * Moves a scheduled interview to a new start, in the same format as `startsAt`. Length, panel and location stay the same.
   * If someone on the panel is busy at the new time, it throws an error that says who, and the interview stays where it was.
   * The panel gets a new calendar invitation; the candidate is not told.
   */
  rescheduleInterview(input: { interviewId: string; startsAt: string }): Promise<Interview>;

  /** Sends a text message, at most 320 characters. */
  sendSms(input: { to: string; text: string }): Promise<{ messageId: string }>;

  /** Sends an email in plain text from the recruiting mailbox. */
  sendEmail(input: { to: string; subject: string; body: string }): Promise<{ messageId: string }>;
};
