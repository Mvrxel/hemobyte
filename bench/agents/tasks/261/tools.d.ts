interface Site {
  id: string;
  /** Name of the school. */
  name: string;
  address: string;
  wave: number;
  status: "planned" | "confirmed" | "postponed" | "installed";
  /** Day of the installation, "YYYY-MM-DD"; null if there is none at the moment. */
  installationDate: string | null;
  /** The technician who looks after this school. */
  technicianId: string;
  contactName: string;
  contactPhone: string | null;
  accessPoints: number;
}

declare const tools: {
  /** Lists the schools in the Wi-Fi rollout project, ordered by name. */
  listSites(input: { wave?: number }): Promise<{ sites: Site[] }>;

  /** Creates a task in the Wi-Fi rollout project. The assignee is told by email. `dueDate` is "YYYY-MM-DD". */
  createTask(input: {
    title: string;
    siteId?: string;
    assigneeId?: string;
    dueDate?: string;
    description?: string;
  }): Promise<{ id: string; title: string; siteId: string | null; assigneeId: string | null; dueDate: string | null; status: "open" }>;
};
