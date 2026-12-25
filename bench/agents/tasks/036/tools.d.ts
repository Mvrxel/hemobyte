interface Project {
  id: string;
  /** Internal job number, for example "2025-11". */
  number: string;
  name: string;
  clientName: string;
  status: "active" | "on_hold" | "completed";
}

interface Phase {
  id: string;
  name: string;
  /** Hours planned for the whole phase, all people together. */
  plannedHours: number;
  startsOn: string;
  endsOn: string;
}

interface TimeEntry {
  id: string;
  projectId: string;
  /** null if the person did not choose a phase. */
  phaseId: string | null;
  personName: string;
  /** Day the work was done, for example "2026-03-09". */
  date: string;
  minutes: number;
  note: string | null;
}

declare const tools: {
  /** Lists the projects of the office, without their phases. */
  listProjects(input: { status?: Project["status"] }): Promise<Project[]>;

  /** Returns one project with its phases in the order in which they are worked through. */
  getProject(input: { id: string }): Promise<Project & { phases: Phase[] }>;

  /** Lists booked working time, oldest first, 50 entries per page. `page` starts at 1. `from` and `to` are days and both are included. */
  listTimeEntries(input: { projectId?: string; from?: string; to?: string; page?: number }): Promise<{ entries: TimeEntry[]; nextPage: number | null }>;
};
