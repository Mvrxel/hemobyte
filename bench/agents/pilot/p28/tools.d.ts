interface Deployment {
  id: string;
  service: string;
  version: string;
  commit: string;
  deployedBy: string;
  /** Date and time in UTC, ISO 8601. */
  startedAt: string;
  /** Date and time in UTC, ISO 8601; null while it is still running. */
  finishedAt: string | null;
  status: "running" | "succeeded" | "failed" | "rolled_back";
}

declare const tools: {
  /** Lists deployments to production, newest first; with `service`, only those of one service. */
  listDeployments(input: { service?: string }): Promise<{ deployments: Deployment[] }>;

  /**
   * Returns the raw log lines of one service, oldest first, 50 lines per call. If `nextCursor` is not null, call again with the same input plus this `cursor` to get the lines that follow.
   * `from` (inclusive) and `to` (exclusive) are UTC times such as "2026-01-31T18:00:00Z". Without them you get everything that is still there; lines older than 14 hours are removed.
   * A log line looks like `2026-01-31T18:00:00Z LEVEL [component] message`, with a UTC time and the level INFO, WARN or ERROR. Lines that start with spaces are the stack trace of the line above them.
   * Fails if the service does not exist.
   */
  getLogLines(input: { service: string; from?: string; to?: string; cursor?: string }): Promise<{ lines: string[]; nextCursor: string | null }>;
};
