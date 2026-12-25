interface JobRun {
  runId: string;
  jobId: string;
  jobName: string;
  /** 1 for the first try, every retry is a run of its own with the next number. 0 for a skipped run, which was never tried. */
  attempt: number;
  /** "skipped": the run was never started, because a job that has to finish before it did not. */
  status: "succeeded" | "failed" | "skipped";
  /** UTC. */
  scheduledAt: string;
  /** UTC, null for skipped runs. */
  startedAt: string | null;
  /** UTC, null for skipped runs. */
  endedAt: string | null;
  /** Last line of the job's log. */
  message: string;
}

interface Job {
  jobId: string;
  name: string;
  system: string;
  /** Jobs that have to finish before this one can start. */
  waitsFor: string[];
  /** Time on the morning after the batch by which the job has to be through, "HH:MM" in local time. */
  dueBy: string;
  team: string;
  contactName: string;
  contactPhone: string;
}

declare const tools: {
  /** Lists the job runs of one night's batch, latest first, 20 per page. Pages start at 1. Runs are kept for two nights. */
  listJobRuns(input: {
    /** The evening on which the batch started, such as "2026-08-14". */
    batchDate: string;
    page?: number;
  }): Promise<{ runs: JobRun[]; nextPage: number | null; total: number }>;

  /** Gets the definition of one job with its contact. */
  getJob(input: { jobId: string }): Promise<Job>;
};
