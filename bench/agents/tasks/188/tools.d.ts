interface Team {
  id: string;
  /** Name in the league, for example "Westbury Rovers U12". */
  name: string;
  ageGroup: string;
  league: string;
}

interface Fixture {
  id: string;
  matchday: number;
  /** Name in the league with the age group at the end, for example "Melksham Colts U12". The same goes for `awayTeam`. */
  homeTeam: string;
  awayTeam: string;
  /** YYYY-MM-DD, or null while a postponed match has no new date. */
  date: string | null;
  /** Local kick-off time as HH:MM, or null as above. */
  kickOff: string | null;
  ground: { name: string; address: string };
  status: "scheduled" | "postponed";
  referee: string | null;
}

interface CalendarEvent {
  id: string;
  title: string;
  type: "match" | "training" | "social" | "other";
  /** Local time as YYYY-MM-DDTHH:MM. */
  start: string;
  /** Local time as YYYY-MM-DDTHH:MM. */
  end: string;
  location: string | null;
  notes: string | null;
  createdBy: string;
}

declare const tools: {
  /** League website: lists the teams that the user looks after. */
  listMyTeams(input: {}): Promise<{ teams: Team[] }>;

  /** League website: lists all fixtures of a team for the current season, in order of matchday. Every fixture has the team either as home or as away team, with its name as in `listMyTeams`. */
  listFixtures(input: { teamId: string }): Promise<{ season: string; publishedAt: string; fixtures: Fixture[] }>;

  /** Team calendar of the under-12s: lists the events that start on one of the days from `from` to `to` (YYYY-MM-DD, both included), oldest first. */
  listEvents(input: { from: string; to: string }): Promise<{ events: CalendarEvent[] }>;

  /** Team calendar of the under-12s: adds an event. Players and parents see it at once. */
  createEvent(input: { title: string; type: CalendarEvent["type"]; start: string; end: string; location?: string; notes?: string }): Promise<{ event: CalendarEvent }>;

  /** Team calendar of the under-12s: changes the given fields of an event and leaves the others as they are. */
  updateEvent(input: { eventId: string; title?: string; start?: string; end?: string; location?: string; notes?: string }): Promise<{ event: CalendarEvent }>;
};
