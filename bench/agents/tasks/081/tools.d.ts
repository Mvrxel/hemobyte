interface Person {
  id: string;
  name: string;
  email: string;
  team: string;
  title: string;
}

interface Task {
  id: string;
  title: string;
  projectId: string;
  assigneeId: string | null;
  /** "todo", "in_progress" and "blocked" are open; "done" and "cancelled" are closed. */
  status: "todo" | "in_progress" | "blocked" | "done" | "cancelled";
  priority: "low" | "normal" | "high";
  /** "YYYY-MM-DD" */
  dueDate: string | null;
}

interface Project {
  id: string;
  name: string;
  leadId: string;
  /** Person who stands in for the lead; null if nobody has been named. */
  deputyId: string | null;
  status: "active" | "closing";
  startDate: string;
  endDate: string | null;
}

declare const tools: {
  /** Finds people in the staff directory whose name contains the given text. */
  findPeople(input: { name: string }): Promise<{ people: Person[] }>;

  /** Lists tasks that match all given filters, ordered by id, 25 per page. The first page is 1. */
  listTasks(input: {
    assigneeId?: string;
    projectId?: string;
    status?: Task["status"];
    page?: number;
  }): Promise<{ tasks: Task[]; page: number; totalPages: number; totalTasks: number }>;

  /** Returns one project. */
  getProject(input: { projectId: string }): Promise<Project>;

  /**
   * Changes the given fields of a task and returns the task as it is afterwards. When the server is busy, the call fails with
   * the error "503 Service Unavailable" and nothing is changed; the same call can be made again right away.
   */
  updateTask(input: {
    taskId: string;
    assigneeId?: string | null;
    status?: Task["status"];
    priority?: Task["priority"];
    dueDate?: string | null;
  }): Promise<Task>;

  /** Adds a comment to a task. It can fail with "503 Service Unavailable" in the same way as `updateTask`; no comment is added then. */
  addComment(input: { taskId: string; text: string }): Promise<{ commentId: string; taskId: string }>;
};
