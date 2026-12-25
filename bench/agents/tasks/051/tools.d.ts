interface Project {
  id: string;
  code: string;
  name: string;
  status: "planning" | "construction" | "complete";
  projectManager: string;
  contractor: string | null;
  /** The budget as first approved, in Canadian dollars before tax. It is not changed by change orders. */
  budget: { construction: number; fees: number; contingency: number };
  startDate: string;
  plannedCompletion: string;
}

interface ChangeOrder {
  /** Number within the project, e.g. "CO-03". */
  number: string;
  projectId: string;
  title: string;
  reason: "site_condition" | "design_change" | "client_request" | "regulatory";
  /** Canadian dollars before tax. Negative if the change makes the job cheaper. */
  amount: number;
  /** "draft" and "submitted" are not decided yet. */
  status: "draft" | "submitted" | "approved" | "rejected" | "withdrawn";
  raisedOn: string;
  decidedOn: string | null;
}

declare const tools: {
  /** Finds capital projects of the university. A project matches if its name contains every word of `query`, in upper or lower case. */
  searchProjects(input: { query: string }): Promise<{ projects: Project[] }>;

  /** Lists all change orders of a project in the order of their numbers. */
  listChangeOrders(input: { projectId: string }): Promise<{ changeOrders: ChangeOrder[] }>;
};
