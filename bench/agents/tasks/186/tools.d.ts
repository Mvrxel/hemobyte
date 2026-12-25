interface Project {
  id: string;
  name: string;
  clientName: string;
  clientEmail: string;
  address: string;
  status: "active" | "finished" | "enquiry";
}

interface Task {
  id: string;
  projectId: string;
  title: string;
  /** "waiting_for_client": the work stands still until the client has answered `question`. */
  status: "todo" | "in_progress" | "waiting_for_client" | "done";
  /** Day on which the work is planned, for example "2026-05-27". null if it is not planned yet. */
  plannedFor: string | null;
  /** When the task was ticked off, in UTC. null if it is not done. */
  completedAt: string | null;
  /** "internal" tasks are only for the user's own eyes. "client" tasks may be shown to the client. */
  visibility: "client" | "internal";
  /** What the client has to decide or answer. Only set for tasks that wait for the client. */
  question: string | null;
}

declare const tools: {
  /** Lists the user's projects by name. */
  listProjects(input: { status?: Project["status"] }): Promise<Project[]>;

  /** Lists all tasks of one project, finished ones included, in the order in which the user arranged them. */
  listTasks(input: { projectId: string }): Promise<Task[]>;
};
