type Project = "licence-renewal" | "vehicle-tax";

interface TestRun {
  id: string;
  project: Project;
  /** "nightly" runs start on their own every night at 01:00 UTC, "pull_request" runs check a proposed change, "manual" runs are started by a person. */
  kind: "nightly" | "pull_request" | "manual";
  branch: string;
  /** Name of the person who started the run, null for nightly runs. */
  startedBy: string | null;
  /** UTC */
  startedAt: string;
  /** UTC */
  finishedAt: string;
  totals: { passed: number; failed: number; skipped: number };
}

interface TestResult {
  /** Stays the same from run to run. */
  testId: string;
  suite: string;
  name: string;
  status: "passed" | "failed" | "skipped";
  durationMs: number;
  /** The error message of a failed test, otherwise null. */
  message: string | null;
}

declare const tools: {
  /** Lists the finished test runs of a project, newest first. */
  listTestRuns(input: { project: Project; kind?: TestRun["kind"] }): Promise<{ runs: TestRun[] }>;

  /** Returns the results of one test run, one entry per test. Fails if the run does not exist. */
  getTestResults(input: { runId: string; status?: TestResult["status"] }): Promise<{ runId: string; results: TestResult[] }>;
};
