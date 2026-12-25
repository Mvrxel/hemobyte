interface Issue {
  id: string;
  title: string;
  subjectLine: string;
  /** "regular" is the monthly issue, "special" an extra one on a single topic, "test" a trial run to the editors. */
  kind: "regular" | "special" | "test";
  /** UTC. */
  sentAt: string;
  recipientCount: number;
}

interface Delivery {
  employeeId: string;
  address: string;
  /** "bounced" means that the mail never reached the mailbox. */
  status: "delivered" | "bounced";
  /** Time of the first opening in UTC, `null` if the mail was not opened. */
  openedAt: string | null;
  openCount: number;
  clickCount: number;
}

interface Employee {
  id: string;
  name: string;
  address: string;
  departmentId: string;
  site: string;
  /** People who left stay in the directory, with their last department. */
  status: "active" | "left";
}

interface Department {
  id: string;
  name: string;
  head: string;
  costCentre: string;
}

declare const tools: {
  /** Lists the issues of the staff newsletter that were sent, newest first. */
  listIssues(input: { sentFrom?: string; sentTo?: string }): Promise<Issue[]>;

  /** Lists what happened to one issue for each recipient, 100 recipients per page. The first page is 1. */
  listDeliveries(input: { issueId: string; page?: number }): Promise<{ deliveries: Delivery[]; nextPage: number | null }>;

  /** Lists the staff directory, 100 people per page. The first page is 1. */
  listEmployees(input: { departmentId?: string; page?: number }): Promise<{ employees: Employee[]; nextPage: number | null }>;

  /** Lists all departments. */
  listDepartments(input: {}): Promise<Department[]>;
};
