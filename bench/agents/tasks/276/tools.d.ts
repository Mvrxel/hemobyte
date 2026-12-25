interface Person {
  id: string;
  name: string;
  email: string;
  languages: string[];
}

interface Project {
  id: string;
  name: string;
  /** Name of the client the work is for. A client can have several projects. */
  client: string;
  deadline: string | null;
}

interface Task {
  id: string;
  title: string;
  projectId: string;
  assigneeId: string | null;
  /** "todo" and "in_progress" are open. "done" and "cancelled" are closed. */
  status: "todo" | "in_progress" | "done" | "cancelled";
  dueOn: string | null;
  words: number;
}

declare const tools: {
  /** Lists everybody who works for the agency. */
  listPeople(input: {}): Promise<Person[]>;

  /** Lists the projects of the agency. */
  listProjects(input: { client?: string }): Promise<Project[]>;

  /**
   * Lists tasks by id, 12 per page. `page` starts at 1. `open: true` returns only open tasks, `open: false` only closed ones.
   * Every call looks at the tasks as they are at that moment, so pages shift when tasks change between two calls.
   */
  listTasks(input: { assigneeId?: string; projectId?: string; open?: boolean; page?: number }): Promise<{ tasks: Task[]; total: number; nextPage: number | null }>;

  /** Changes the given fields of one task and leaves the others as they are. */
  updateTask(input: { id: string; assigneeId?: string | null; status?: Task["status"]; dueOn?: string | null }): Promise<Task>;

  /** Adds a comment to a task in the name of the user. */
  addComment(input: { taskId: string; text: string }): Promise<{ id: string; taskId: string; text: string }>;
};
