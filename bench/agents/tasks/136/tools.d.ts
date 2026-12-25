interface Team {
  id: string;
  name: string;
  costCentre: string;
}

interface Project {
  id: string;
  /** Path of the repository, for example "metering/meter-readings". */
  path: string;
  teamId: string;
  visibility: "internal" | "private";
}

interface PipelineRun {
  id: string;
  projectId: string;
  branch: string;
  trigger: "push" | "merge_request" | "schedule";
  status: "success" | "failed" | "cancelled";
  /** UTC */
  startedAt: string;
  /** Time on the build machines, in seconds. */
  durationSeconds: number;
}

declare const tools: {
  /** Lists all development teams. */
  listTeams(input: {}): Promise<{ teams: Team[] }>;

  /** Lists all projects. Every project belongs to one team. */
  listProjects(input: { teamId?: string }): Promise<{ projects: Project[] }>;

  /**
   * Lists finished pipeline runs, newest first, 100 per page. `startedFrom` is inclusive and `startedBefore` is exclusive, both are UTC times such as "2026-01-31T00:00:00Z".
   * `nextPage` is null on the last page.
   */
  listPipelineRuns(input: { startedFrom?: string; startedBefore?: string; projectId?: string; page?: number }): Promise<{ runs: PipelineRun[]; nextPage: number | null }>;
};
