interface Project {
  id: string;
  name: string;
  costCentre: string;
  status: "active" | "closed";
}

interface TimesheetEntry {
  id: string;
  projectId: string;
  personId: string;
  /** Calendar day, for example "2026-01-31". */
  date: string;
  /** In steps of a quarter of an hour, for example 7.75. */
  hours: number;
  /** "submitted" entries wait for approval, "rejected" entries were turned down. */
  status: "submitted" | "approved" | "rejected";
  note: string | null;
}

interface ExternalPerson {
  personId: string;
  name: string;
  supplier: string;
  role: string;
  /** In euros, without VAT, for a day of 8 hours. Shorter and longer days are charged by the hour, at an eighth of the day rate. */
  dayRate: number;
  contractEnd: string;
}

interface BudgetLine {
  category: "external_staff" | "licences" | "hardware" | "training";
  /** Euros for the whole year, without VAT. */
  planned: number;
  /** Euros spent from 1 January up to and including the day `spentUntil`, without VAT. */
  spent: number;
  spentUntil: string;
}

declare const tools: {
  /** Lists the projects of the department. */
  listProjects(input: {}): Promise<{ projects: Project[] }>;

  /** Lists the timesheet entries of a project from day `from` to day `to`, both included, by date, 100 per page. Contains the department's own employees as well as external staff. `nextPage` is null on the last page. */
  listTimesheetEntries(input: { projectId: string; from: string; to: string; page?: number }): Promise<{ entries: TimesheetEntry[]; nextPage: number | null }>;

  /** Lists all external staff under contract with their suppliers and rates. The department's own employees are not in this list. */
  listExternalStaff(input: {}): Promise<{ people: ExternalPerson[] }>;

  /** Returns the budget of a project for one year. Fails if there is none. */
  getProjectBudget(input: { projectId: string; year: number }): Promise<{ projectId: string; year: number; currency: "EUR"; lines: BudgetLine[] }>;
};
