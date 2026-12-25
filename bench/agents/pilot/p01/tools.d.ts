interface Release {
  /** For example "v4.10.0". */
  tag: string;
  title: string;
  author: string;
  /** UTC timestamp. */
  publishedAt: string;
}

interface PullRequest {
  number: number;
  title: string;
  /** Login name of the author. */
  author: string;
  url: string;
  /** Branch that the changes go into, for example "main". */
  base: string;
  /** "closed" means closed without merging. */
  state: "open" | "merged" | "closed";
  additions: number;
  deletions: number;
  /** UTC timestamp. */
  createdAt: string;
  /** UTC timestamp, null if it is not merged. */
  mergedAt: string | null;
  /** Key of the ticket it belongs to, for example "SHOP-2100". Null if no ticket is linked. */
  ticketKey: string | null;
}

interface Ticket {
  key: string;
  title: string;
  type: "story" | "bug" | "task";
  /** "testing" means that the code is merged and QA is testing it or will test it. */
  status: "backlog" | "in_progress" | "in_review" | "testing" | "done";
  priority: "low" | "medium" | "high";
  /** Full name of the developer. */
  assignee: string;
  qa: {
    /** "passed" is QA's sign-off. "not_needed" means that QA has decided that no test is needed, which counts as signed off. */
    status: "not_started" | "in_progress" | "failed" | "passed" | "not_needed";
    /** Full name of the tester, null if nobody has been assigned. */
    tester: string | null;
  };
  /** UTC timestamp. */
  updatedAt: string;
}

declare const tools: {
  /** Lists the published releases of a repository, newest first. Throws if the repository does not exist. */
  listReleases(input: { repo: string }): Promise<{ releases: Release[] }>;

  /** Lists the pull requests of a repository, the most recently created first, 20 per page. Can be limited to one state and one base branch. Throws if the repository does not exist. */
  listPullRequests(input: { repo: string; state?: PullRequest["state"]; base?: string; page?: number }): Promise<{ pullRequests: PullRequest[]; nextPage: number | null }>;

  /** Gets tickets from the issue tracker by their keys, at most 50 keys per call. Keys that do not exist are left out of the answer. */
  getTickets(input: { keys: string[] }): Promise<{ tickets: Ticket[] }>;
};
