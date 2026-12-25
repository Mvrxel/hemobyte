interface Issue {
  number: number;
  title: string;
  author: string;
  state: "open" | "closed";
  /** Null while the issue is open. */
  closeReason: "completed" | "not_planned" | null;
  labels: string[];
  pinned: boolean;
  commentCount: number;
  createdAt: string;
  /** Last time anything happened on the issue: a comment, a new label, an edit. UTC. */
  updatedAt: string;
}

declare const tools: {
  /** Lists the issues of the kitelog project, highest number first, 20 per page, starting with page 1. `state` is "open" if left out. With `label`, only issues that have this label. */
  listIssues(input: { state?: "open" | "closed" | "all"; label?: string; page?: number }): Promise<{ issues: Issue[]; totalCount: number; nextPage: number | null }>;
  /** Writes a public comment on an issue. When the service is overloaded it throws an error that starts with "503". Nothing has been saved then, and the same call can be made again. */
  addComment(input: { issueNumber: number; body: string }): Promise<{ commentId: number; createdAt: string }>;
  /** Closes an issue. Throws if it is closed already. When the service is overloaded it throws an error that starts with "503". Nothing has been changed then, and the same call can be made again. */
  closeIssue(input: { issueNumber: number; reason: "completed" | "not_planned" }): Promise<Issue>;
};
