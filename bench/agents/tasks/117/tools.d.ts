interface Webinar {
  id: string;
  title: string;
  language: "de" | "en" | "pl";
  /** Planned start and end, UTC. */
  startsAt: string;
  endsAt: string;
  status: "planned" | "ended" | "cancelled";
  registrations: number;
}

/** One stay in the webinar room. Somebody who drops out and comes back has several. */
interface Stay {
  webinarId: string;
  /** Name, email address and company as the person typed them in when registering. */
  name: string;
  email: string;
  company: string | null;
  role: "host" | "speaker" | "attendee";
  joinedAt: string;
  leftAt: string;
  durationSeconds: number;
}

interface Contact {
  id: string;
  firstName: string;
  lastName: string;
  /** Always in lower case. */
  email: string;
  company: string;
  stage: "lead" | "opportunity" | "customer";
  /** User id of the sales rep who looks after the contact. `null` if nobody does yet. */
  ownerId: string | null;
  createdAt: string;
}

interface User {
  id: string;
  name: string;
  email: string;
  team: "sales" | "marketing" | "service";
}

declare const tools: {
  /** Lists webinars that start between `from` and `to` (UTC dates as YYYY-MM-DD, both days included). */
  listWebinars(input: { from: string; to: string }): Promise<{ webinars: Webinar[] }>;

  /** Returns the attendance log of a webinar that has ended, in the order in which people joined. Logs are deleted 14 days after the webinar. */
  getAttendanceLog(input: { webinarId: string }): Promise<{ stays: Stay[] }>;

  /** Looks up contacts in the CRM by email address, at most 20 addresses per call. Upper and lower case make no difference. Addresses that are not in the CRM are missing from the result. */
  findContacts(input: { emails: string[] }): Promise<{ contacts: Contact[] }>;

  /** Lists the users of the CRM. */
  listUsers(input: { team?: User["team"] }): Promise<{ users: User[] }>;
};
