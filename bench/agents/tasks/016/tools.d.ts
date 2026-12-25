interface Build {
  id: string;
  /** Counts up within the repository. */
  number: number;
  repository: string;
  branch: string;
  commit: {
    sha: string;
    message: string;
    authorName: string;
    authorEmail: string;
  };
  /** "cancelled" means that somebody stopped the build before it had a result. */
  status: "passed" | "failed" | "cancelled" | "running";
  /** Name of the stage that failed, null if none did. */
  failedStage: string | null;
  /** UTC */
  startedAt: string;
  /** UTC, null while the build is running. */
  finishedAt: string | null;
}

declare const tools: {
  /**
   * Lists the builds of a repository, newest first. Every commit that is pushed to a branch gets its own build.
   * Without `branch` the builds of all branches are listed. `limit` is 20 if left out and can be at most 100.
   * Fails if the repository does not exist.
   */
  listBuilds(input: { repository: string; branch?: string; limit?: number }): Promise<{ builds: Build[] }>;
};
