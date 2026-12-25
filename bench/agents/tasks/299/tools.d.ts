interface Finding {
  /** Such as "IA-0042" */
  id: string;
  title: string;
  /** Name of the audit in which it was found */
  audit: string;
  department: string;
  severity: "high" | "medium" | "low";
  /**
   * `open`: not solved yet, whether or not work on it has begun. `closed`: solved and checked by Internal Audit.
   * `risk_accepted`: management decided to live with it, nothing more will be done.
   */
  status: "open" | "closed" | "risk_accepted";
  /** YYYY-MM-DD */
  raisedOn: string;
  /** Day by which the department promised to solve it, YYYY-MM-DD. `null` while no date has been agreed. */
  dueDate: string | null;
  /** YYYY-MM-DD, only for closed findings */
  closedOn: string | null;
  actionOwner: string | null;
}

declare const tools: {
  /** Lists the findings of Internal Audit, newest first, 50 per page. The first page is 1; `nextPage` is `null` on the last page. */
  listFindings(input: { page?: number }): Promise<{ findings: Finding[]; total: number; nextPage: number | null }>;
};
