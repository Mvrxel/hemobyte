interface Employee {
  id: string;
  fullName: string;
  department: string;
  site: "Southampton" | "Portsmouth" | "Reading";
  status: "active" | "left";
  /** Last day of employment, YYYY-MM-DD. Also set for active staff who have handed in their notice. `null` if no end is planned. */
  lastDay: string | null;
}

interface Badge {
  id: string;
  employeeId: string;
  kind: "door" | "parking" | "lab";
  /** Only `active` badges open anything. */
  status: "active" | "blocked" | "returned" | "lost";
  issuedOn: string;
  /** Last time the badge opened a door or barrier, in UTC. `null` if it was never used. */
  lastUsedAt: string | null;
}

declare const tools: {
  /** Lists employees from the HR system, sorted by id, 25 per page. Pages start at 1. */
  listEmployees(input: { status?: Employee["status"]; page?: number }): Promise<{ employees: Employee[]; nextPage: number | null }>;

  /** Lists all badges that were ever issued to an employee, from the door control system. */
  listBadges(input: { employeeId: string }): Promise<{ badges: Badge[] }>;

  /**
   * Blocks an active badge at once. The reason is kept in the log.
   * The door control system is sometimes overloaded and then throws "Service busy, please try again"; nothing has changed in that case and the same call can be repeated.
   * Any other error is final, for example for badges that belong to the landlord of a building.
   */
  blockBadge(input: { badgeId: string; reason: string }): Promise<Badge>;
};
