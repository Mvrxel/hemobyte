interface DayHours {
  weekday: "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday" | "Saturday" | "Sunday";
  /** Local time of the practice, such as "08:00". null if the practice is closed all day. */
  opens: string | null;
  closes: string | null;
}

interface PlannedRun {
  id: string;
  jobName: string;
  /** ISO date and time in UTC. */
  startsAt: string;
  /** How long the job usually takes. */
  expectedMinutes: number;
}

interface RemoteSession {
  id: string;
  bookedBy: string;
  purpose: string | null;
  /** ISO date and time in UTC. */
  startsAt: string;
  /** ISO date and time in UTC. */
  endsAt: string;
  status: "confirmed" | "cancelled";
}

declare const tools: {
  /** Opening hours of the practice in its local time, and the single days on which it stays closed (ISO dates). */
  getOpeningHours(input: {}): Promise<{ timeZone: string; week: DayHours[]; closedOn: { date: string; reason: string }[] }>;

  /**
   * Lists the backups and other jobs that will run on the server at any time between `from` and `to`, earliest first.
   * `from` and `to` are ISO dates with time in UTC, such as "2026-04-01T06:00:00Z". Runs are planned about two weeks ahead.
   */
  listPlannedRuns(input: { from: string; to: string }): Promise<{ runs: PlannedRun[] }>;

  /**
   * Lists the booked remote desktop sessions that touch the time between `from` and `to`, earliest first, also cancelled ones.
   * `from` and `to` are ISO dates with time in UTC, such as "2026-04-01T06:00:00Z".
   */
  listRemoteSessions(input: { from: string; to: string }): Promise<{ sessions: RemoteSession[] }>;
};
