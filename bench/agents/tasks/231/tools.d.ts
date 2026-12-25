interface Department {
  id: string;
  name: string;
  shortName: string;
  head: string;
}

interface Project {
  id: string;
  name: string;
  departmentId: string;
  /** By approved budget: "small" is below 100,000 euros, "large" is 250,000 euros or more. */
  size: "small" | "medium" | "large";
  /** "stopped" projects were ended early without a result. */
  status: "running" | "finished" | "stopped";
  /** All dates are "YYYY-MM-DD". */
  startDate: string;
  /** End date in the approved project plan. */
  plannedEnd: string;
  /** Day on which the project was finished; null if it is still running or was stopped. */
  finishedOn: string | null;
  /** Approved budget in euros. */
  budget: number;
}

declare const tools: {
  /** Lists the departments of the ministry. */
  listDepartments(input: {}): Promise<{ departments: Department[] }>;

  /**
   * Lists projects from the project register, ordered by id, 50 per page. All filters are optional and are combined.
   * `finishedFrom` and `finishedTo` are days and both are included. `nextPage` is null on the last page.
   */
  listProjects(input: {
    departmentId?: string;
    status?: Project["status"];
    finishedFrom?: string;
    finishedTo?: string;
    page?: number;
  }): Promise<{ projects: Project[]; total: number; nextPage: number | null }>;
};
