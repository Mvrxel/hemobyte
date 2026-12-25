interface Mailing {
  id: string;
  subject: string;
  audience: string;
  /** "scheduled" goes out by itself at `sendAt`. "draft" is still being written. "cancelled" will not go out. */
  status: "sent" | "scheduled" | "draft" | "cancelled";
  /** Day and time of sending on the local clock in the Netherlands, for example "2027-01-14T10:00". `null` for drafts without a date. */
  sendAt: string | null;
  createdBy: string;
}

interface Holiday {
  name: string;
  /** First day, "YYYY-MM-DD". */
  from: string;
  /** Last day, included. */
  to: string;
}

declare const tools: {
  /** Lists the mailings of the account in the order in which they were made, latest first, 15 per page. The first page is 1. */
  listMailings(input: { status?: Mailing["status"]; page?: number }): Promise<{ mailings: Mailing[]; nextPage: number | null }>;
  /** School holidays in the Netherlands for one region and one school year, which runs from August to July. `schoolYear` looks like "2026-2027". */
  getSchoolHolidays(input: { region: "north" | "central" | "south"; schoolYear: string }): Promise<{ region: string; schoolYear: string; holidays: Holiday[] }>;
};
