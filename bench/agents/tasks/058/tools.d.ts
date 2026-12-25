// All times are UTC, such as "2026-10-01T18:00:00Z".

interface ConfigurationItem {
  id: string;
  name: string;
  description: string;
  class: "server" | "database_cluster" | "application" | "storage" | "network_device";
  environment: "production" | "test";
  /** Part of the business that the item belongs to, such as "hr-finance" or "member-portal". */
  businessArea: string;
  supportGroup: string;
}

interface ScheduledRun {
  jobId: string;
  jobName: string;
  ciId: string;
  start: string;
  /** Planned end, with the usual reserve already included. */
  end: string;
  canBeMoved: boolean;
}

interface Change {
  number: string;
  title: string;
  status: "requested" | "approved" | "in_progress" | "completed" | "cancelled";
  risk: "low" | "medium" | "high";
  plannedStart: string;
  plannedEnd: string;
  affectedCiIds: string[];
  assignedTo: string | null;
}

interface ChangeFreeze {
  id: string;
  name: string;
  start: string;
  end: string;
  /** Business areas that the freeze covers. ["all"] covers the whole company. */
  businessAreas: string[];
}

declare const tools: {
  /** Searches the configuration database. Finds items that have every word of `query` in their name or description, ignoring case. */
  findConfigurationItems(input: { query: string }): Promise<{ items: ConfigurationItem[] }>;

  /** Lists the planned batch job runs on one configuration item that touch the period from `from` to `to`, earliest first. */
  listScheduledRuns(input: { ciId: string; from: string; to: string }): Promise<{ runs: ScheduledRun[] }>;

  /** Lists changes in any status whose planned time touches the period from `from` to `to`, earliest first. With `ciId`, only changes that affect this item. */
  listChanges(input: { from: string; to: string; ciId?: string }): Promise<{ changes: Change[] }>;

  /** Lists the change freezes that touch the period from `from` to `to`. */
  listChangeFreezes(input: { from: string; to: string }): Promise<{ freezes: ChangeFreeze[] }>;
};
