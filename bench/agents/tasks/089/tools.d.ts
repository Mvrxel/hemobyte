type Office = "Birmingham" | "Bristol" | "Cardiff" | "Glasgow" | "Leeds";

interface Policy {
  id: string;
  title: string;
  version: string;
  /** `published`: in force. `archived`: replaced by a later version or withdrawn. */
  status: "draft" | "published" | "archived";
  publishedOn: string | null;
  /** Day by which employees had to confirm that they have read the policy, YYYY-MM-DD. `null` if no confirmation is needed. */
  confirmBy: string | null;
  owner: string;
}

interface Confirmation {
  employeeId: string;
  policyId: string;
  /** `confirmed`: the employee has read and accepted the policy. `pending`: not yet. */
  status: "confirmed" | "pending";
  /** UTC time, `null` while pending */
  confirmedAt: string | null;
  /** YYYY-MM-DD */
  dueDate: string;
  remindersSent: number;
}

interface Employee {
  id: string;
  name: string;
  /** `null` for employees without a mailbox */
  email: string | null;
  office: Office;
  department: string;
  /** `on_leave` covers parental, sick and other long leave, not ordinary holidays */
  status: "active" | "on_leave";
  /** YYYY-MM-DD, `null` if not on leave or if the date is not known */
  leaveUntil: string | null;
}

declare const tools: {
  /** Lists the company's policies, newest first. */
  listPolicies(input: { status?: Policy["status"] }): Promise<{ policies: Policy[] }>;

  /** Lists who has and who has not confirmed a policy, one record per current employee, 50 per page. The first page is 1. */
  listConfirmations(input: { policyId: string; page?: number }): Promise<{ confirmations: Confirmation[]; total: number; nextPage: number | null }>;

  /** Lists the current employees from the staff directory, 50 per page. The first page is 1. */
  listEmployees(input: { office?: Office; page?: number }): Promise<{ employees: Employee[]; total: number; nextPage: number | null }>;

  /**
   * Emails one employee a reminder to confirm a policy, and moves the employee's due date to `dueDate` (YYYY-MM-DD).
   * The standard reminder text is used; `note` is added to it. Now and then it throws "Mail service busy, try again": nothing was sent then, and the same
   * call can be made again. Throws "No email address for employee ..." if the employee has no mailbox.
   */
  sendReminder(input: { policyId: string; employeeId: string; dueDate: string; note?: string }): Promise<{ reminderId: string; sentTo: string }>;
};
