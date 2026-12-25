interface Project {
  key: string;
  name: string;
  lead: string;
  /** Names of the repositories that belong to the project. */
  repositories: string[];
  /** Names of the planned and released versions, oldest first. */
  versions: string[];
}

interface Issue {
  /** For example "BPP-1204". */
  key: string;
  type: "story" | "bug" | "task";
  title: string;
  /** Set by hand by the team. "cancelled" means that the work will not be done. */
  status: "todo" | "in_progress" | "in_review" | "done" | "cancelled";
  priority: "low" | "medium" | "high";
  /** Name of the person who works on it, null if nobody does yet. */
  assignee: string | null;
  /** The version for which the issue is planned, null if it is not planned yet. */
  fixVersion: string | null;
  /** UTC */
  updatedAt: string;
}

interface PullRequest {
  number: number;
  repository: string;
  title: string;
  author: string;
  /** "closed" means closed without being merged. */
  state: "open" | "merged" | "closed";
  draft: boolean;
  /** Keys of the issues that are mentioned in the title or the description. */
  linkedIssues: string[];
  /** UTC */
  createdAt: string;
  /** UTC, null if not merged. */
  mergedAt: string | null;
}

declare const tools: {
  /** Lists the projects that you can see. */
  listProjects(input: {}): Promise<{ projects: Project[] }>;

  /** Searches the issues of a project, by key. Fails if the project does not exist. */
  searchIssues(input: { projectKey: string; fixVersion?: string; status?: Issue["status"]; assignee?: string }): Promise<{ issues: Issue[]; total: number }>;

  /** Lists the pull requests of one repository, newest first, 20 per page. `nextPage` is null on the last page. Fails if the repository does not exist. */
  listPullRequests(input: { repository: string; state?: PullRequest["state"]; page?: number }): Promise<{ pullRequests: PullRequest[]; nextPage: number | null }>;
};
