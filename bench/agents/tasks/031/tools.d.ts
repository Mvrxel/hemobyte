interface Repo {
  name: string;
  description: string | null;
  archived: boolean;
  defaultBranch: string;
}

interface BuildRun {
  id: number;
  repo: string;
  workflow: string;
  runner: "linux" | "windows" | "macos";
  /** UTC. */
  startedAt: string;
  /** Null while the run is still going. */
  durationSeconds: number | null;
  /** Null while the run is still going. */
  conclusion: "success" | "failure" | "cancelled" | null;
  triggeredBy: string;
}

interface Plan {
  name: string;
  /** Build minutes that are included each calendar month (UTC), for all repos together. */
  includedMinutes: number;
  /** How many billed minutes one minute on this kind of runner counts for. */
  minuteFactor: { linux: number; windows: number; macos: number };
  pricePerExtraMinuteUsd: number;
}

declare const tools: {
  /** Lists all repos of the company, in alphabetical order. */
  listRepos(input: {}): Promise<{ repos: Repo[] }>;
  /**
   * Lists the build runs of one repo, newest first, 100 per page, starting with page 1.
   * Every finished run is billed, whatever its conclusion: its duration is rounded up to full minutes and then multiplied by the factor of its runner.
   * A run belongs to the month in which it started.
   */
  listBuildRuns(input: { repo: string; page?: number }): Promise<{ runs: BuildRun[]; totalCount: number; nextPage: number | null }>;
  /** Returns the plan the company is on. It has been the same since 2024. */
  getPlan(input: {}): Promise<Plan>;
};
