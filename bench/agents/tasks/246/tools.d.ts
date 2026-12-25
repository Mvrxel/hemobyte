type Role = "host" | "producer" | "editor" | "writer" | "designer" | "social";

interface TemplateTask {
  /** Can contain the placeholders {guest} and {title}, for the name of the guest and the title of the episode. */
  title: string;
  role: Role;
  /** Days counted from the release day: -14 is two weeks before it, 0 is the release day, 1 is the day after it. */
  offsetDays: number;
  estimatedMinutes: number | null;
}

interface TeamMember {
  id: string;
  name: string;
  email: string;
  roles: Role[];
  /** false if the person has left the team. Tasks cannot be given to them. */
  active: boolean;
}

interface Project {
  id: string;
  name: string;
  /** Release day of the episode, for example "2026-01-29". */
  releaseDate: string | null;
  status: "active" | "done";
  taskCount: number;
}

interface NewTask {
  title: string;
  assigneeId: string | null;
  /** A day, for example "2026-01-15". */
  dueDate: string | null;
  estimatedMinutes?: number | null;
}

declare const tools: {
  /** Lists the saved checklists of the team. */
  listTemplates(input: {}): Promise<{ id: string; name: string; taskCount: number; updatedAt: string }[]>;

  /** Returns one checklist with its tasks in working order. */
  getTemplate(input: { id: string }): Promise<{ id: string; name: string; tasks: TemplateTask[] }>;

  /** Lists the people of the team, also those who have left. */
  listTeam(input: {}): Promise<TeamMember[]>;

  /** Lists the projects of the team, newest first. Every episode is a project. */
  listProjects(input: { status?: Project["status"] }): Promise<Project[]>;

  /** Creates an empty project. It fails if there is already a project with this name. */
  createProject(input: { name: string; releaseDate?: string }): Promise<Project>;

  /** Adds tasks to a project in the given order, at most 10 per call. If one of them is not valid, the call fails and none is added. */
  createTasks(input: { projectId: string; tasks: NewTask[] }): Promise<{ taskIds: string[] }>;
};
