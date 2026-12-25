interface ClubEvent {
  id: string;
  name: string;
  /** YYYY-MM-DD */
  date: string;
  type: "match" | "tournament" | "training" | "social";
  venue: string;
  homeOrAway: "home" | "away";
  /** Local time, 24-hour HH:MM. */
  startsAt: string;
  status: "planned" | "cancelled";
}

interface Helper {
  memberId: string;
  /** First name and surname. */
  name: string;
  phone: string | null;
  /** "withdrawn" means that the person signed up and later dropped out. */
  status: "signed_up" | "withdrawn";
}

interface HelperJob {
  id: string;
  eventId: string;
  title: string;
  /** Local time on the day of the event, 24-hour HH:MM. */
  startsAt: string;
  /** Local time on the day of the event, 24-hour HH:MM. */
  endsAt: string;
  peopleNeeded: number;
  helpers: Helper[];
}

declare const tools: {
  /** Lists the club's events between two days (YYYY-MM-DD, both included), in order of date. */
  listEvents(input: { from: string; to: string }): Promise<ClubEvent[]>;

  /** Lists the helper jobs of one event with everybody who put their name down, in alphabetical order of the job title. */
  listHelperJobs(input: { eventId: string }): Promise<HelperJob[]>;
};
