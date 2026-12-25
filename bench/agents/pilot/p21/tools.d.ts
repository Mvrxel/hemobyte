interface Project {
  id: string;
  name: string;
  client: { id: string; name: string };
  status: "planned" | "active" | "on_hold" | "completed";
  /** YYYY-MM-DD */
  startDate: string;
  /** Planned end, YYYY-MM-DD, or null if it is open. */
  dueDate: string | null;
}

interface ProjectMember {
  userId: string;
  name: string;
  role: string;
  /** What the client pays for an hour of this person on this project, in pounds, without VAT. */
  hourlyRate: number;
}

interface TimeEntry {
  id: string;
  projectId: string;
  userId: string;
  /** Day of the work, YYYY-MM-DD. */
  date: string;
  minutes: number;
  /** Whether the client is charged for this time. */
  billable: boolean;
  note: string | null;
}

interface ProjectExpense {
  id: string;
  projectId: string;
  /** YYYY-MM-DD */
  date: string;
  description: string;
  supplier: string | null;
  /** What we paid, in pounds, without VAT. */
  amount: number;
  /** Whether the client is charged for this expense. */
  billable: boolean;
}

declare const tools: {
  /** Finds projects where the project name and the client name together contain all the words of the query. Upper and lower case do not matter, and words of a single character are ignored. */
  searchProjects(input: { query: string }): Promise<{ projects: Project[] }>;

  /** Lists the people on a project with their rates. */
  listProjectMembers(input: { projectId: string }): Promise<{ members: ProjectMember[] }>;

  /** Lists the time entries of a project, oldest first, 20 per page. `from` and `to` are dates (YYYY-MM-DD), both inclusive. Pages start at 1; `nextPage` is null on the last page. */
  listTimeEntries(input: {
    projectId: string;
    from?: string;
    to?: string;
    page?: number;
  }): Promise<{ entries: TimeEntry[]; nextPage: number | null }>;

  /** Lists all expenses that were ever booked on a project, oldest first. */
  listProjectExpenses(input: { projectId: string }): Promise<{ expenses: ProjectExpense[] }>;
};
