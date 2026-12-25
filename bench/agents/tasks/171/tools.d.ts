interface Project {
  id: string;
  name: string;
  managerId: string;
  /** "planned" has not started yet, "on_hold" is paused, "closed" is finished. */
  status: "planned" | "active" | "on_hold" | "closed";
  sponsor: string;
  startDate: string;
  endDate: string | null;
}

interface StatusReport {
  id: string;
  projectId: string;
  /** The month the report is about, "YYYY-MM". */
  month: string;
  /** A "draft" has been started but not handed in. */
  state: "draft" | "submitted";
  health: "green" | "amber" | "red" | null;
  /** UTC; null for drafts. */
  submittedAt: string | null;
}

interface Person {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  department: string;
  external: boolean;
}

declare const tools: {
  /** Lists projects ordered by id, 20 per page. `nextPage` is null on the last page. */
  listProjects(input: { status?: Project["status"]; page?: number }): Promise<{ projects: Project[]; nextPage: number | null }>;

  /** Lists the status reports for one month, given as "YYYY-MM". Projects for which nobody has started a report are not in the list. */
  listStatusReports(input: { month: string }): Promise<{ reports: StatusReport[] }>;

  /** Returns one person from the staff directory. */
  getPerson(input: { personId: string }): Promise<Person>;

  /**
   * Sends an email from the project office's mailbox. The body is plain text; line breaks are kept.
   * Fails with an error that gives the reason if the message cannot be delivered, for example because the mailbox does not exist.
   */
  sendEmail(input: { to: string; subject: string; body: string }): Promise<{ messageId: string }>;
};
