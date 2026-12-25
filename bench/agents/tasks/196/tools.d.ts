type JobName = "admissions-import" | "library-accounts-sync" | "timetable-export";

interface JobRun {
  id: string;
  job: JobName;
  /** "completed_with_warnings" means that the job got to the end but did not take over every record. */
  status: "completed" | "completed_with_warnings" | "failed" | "running";
  /** UTC */
  startedAt: string;
  /** UTC, null while the job is running. */
  finishedAt: string | null;
  /** "schedule", or the name of the person who started the job. */
  startedBy: string;
}

declare const tools: {
  /** Lists the runs of the nightly jobs of the last few days, newest first. */
  listJobRuns(input: { job?: JobName }): Promise<{ runs: JobRun[] }>;

  /**
   * Returns the whole log of one run as plain text, one message per line. Each line starts with the time (UTC) and the level, for example:
   * `02:00:06 WARN  Row 12: A26-001873 (Berg, Hanna) rejected: no degree programme chosen`.
   * `(Berg, Hanna)` is last name, first name. Fails if the run does not exist.
   */
  getRunLog(input: { runId: string }): Promise<{ runId: string; text: string }>;
};
