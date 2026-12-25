interface Team {
  id: string;
  /** For example "U9 Kestrels". */
  name: string;
  ageGroup: string;
  homePitch: string | null;
  folded: boolean;
}

interface Volunteer {
  id: string;
  firstName: string;
  lastName: string;
  email: string | null;
  phone: string | null;
  role: "coach" | "helper" | "committee";
  /** The teams this person works with. One person can be with several teams. Empty for people without a team. */
  teamIds: string[];
  /** Date, YYYY-MM-DD. */
  joinedOn: string;
  /** Date on which the person left the club, or null for people who are still with the club. */
  leftOn: string | null;
}

interface BackgroundCheck {
  id: string;
  volunteerId: string;
  /** "in_progress": applied for, no result yet. "cleared": the certificate was issued. */
  status: "in_progress" | "cleared";
  certificateNumber: string | null;
  /** Date, YYYY-MM-DD. */
  appliedOn: string;
  /** Date of the certificate, null while the check is in progress. */
  issuedOn: string | null;
  /** Last day on which the certificate counts, null while the check is in progress. */
  validUntil: string | null;
}

declare const tools: {
  /** Lists the teams of the current season. Teams that have folded are left out unless `includeFolded` is true. */
  listTeams(input: { includeFolded?: boolean }): Promise<{ teams: Team[] }>;

  /** Lists all volunteers by last name, 20 per page, including people who have left the club. The first page is 1. `nextPage` is null on the last page. */
  listVolunteers(input: { page?: number }): Promise<{ volunteers: Volunteer[]; total: number; nextPage: number | null }>;

  /** Lists all background checks of one volunteer, oldest first. The list is empty if none was ever applied for. A renewal is a new check. */
  listBackgroundChecks(input: { volunteerId: string }): Promise<{ checks: BackgroundCheck[] }>;

  /** Sends an email with a plain text body from the club's address. */
  sendEmail(input: { to: string; subject: string; body: string }): Promise<{ messageId: string; status: "queued" }>;
};
