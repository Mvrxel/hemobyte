interface JobRun {
  id: string;
  /** Name of the job, such as "deploy-docs". */
  job: string;
  branch: string;
  commit: string;
  /** "push" or "pull_request" for a change, "schedule" for a run at a fixed time. */
  trigger: "push" | "pull_request" | "schedule";
  status: "running" | "success" | "failed" | "cancelled";
  /** ISO date-time in UTC. */
  startedAt: string;
  /** null while the job is running. */
  durationSeconds: number | null;
}

declare const tools: {
  /**
   * Lists the runs of all CI jobs of the repository, newest first, 100 per page. The first page is 1 and `nextPage` is null on the last page.
   * `from` (included) and `to` (not included) limit the start time; both are ISO dates or date-times in UTC, and a date alone means 00:00.
   */
  listJobRuns(input: {
    branch?: string;
    job?: string;
    status?: JobRun["status"];
    from?: string;
    to?: string;
    page?: number;
  }): Promise<{ runs: JobRun[]; totalCount: number; nextPage: number | null }>;
};
