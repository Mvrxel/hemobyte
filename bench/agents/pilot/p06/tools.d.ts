interface Project {
  id: string;
  name: string;
  client: string;
  address: string;
  manager: string;
  status: "planned" | "running" | "finished";
  /** As YYYY-MM-DD. */
  startOn: string;
  /** Day by which everything must be finished, as YYYY-MM-DD. */
  dueOn: string;
}

interface Task {
  id: string;
  projectId: string;
  title: string;
  /** Person or company that does the task. */
  assignee: string;
  status: "todo" | "in_progress" | "done";
  /** First day, as YYYY-MM-DD. */
  startOn: string;
  /** Last day, included, as YYYY-MM-DD. The same as `startOn` for a task of one day. */
  endOn: string;
  /** Length of the task in working days. Does not change when the dates are changed. */
  workingDays: number;
  /** Ids of the tasks that must be finished first. The task can start on the next working day after the last of them ends. */
  dependsOn: string[];
}

interface Comment {
  id: string;
  taskId: string;
  text: string;
}

declare const tools: {
  /** Lists all projects of the company. */
  listProjects(input: {}): Promise<{ projects: Project[] }>;

  /** Lists all tasks of a project in the order in which they were added to the plan. Throws if the project does not exist. */
  listTasks(input: { projectId: string }): Promise<{ tasks: Task[] }>;

  /** Returns the days of the week on which the company works and the bank holidays of 2026 (YYYY-MM-DD), on which it does not work. */
  getWorkCalendar(input: {}): Promise<{ workDays: ("monday" | "tuesday" | "wednesday" | "thursday" | "friday" | "saturday" | "sunday")[]; holidays: { date: string; name: string }[] }>;

  /** Changes the dates or the status of a task and returns the changed task. Fields that are left out stay as they are. Other tasks do not move with it, and working days are not checked. Throws if the task does not exist, if a date is not YYYY-MM-DD, or if the task would end before it starts. */
  updateTask(input: { taskId: string; startOn?: string; endOn?: string; status?: Task["status"] }): Promise<Task>;

  /** Adds a comment to a task. The assignee gets it by email. Throws if the task does not exist or if the text is empty. */
  addComment(input: { taskId: string; text: string }): Promise<Comment>;
};
