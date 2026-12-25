interface Deployment {
  id: string;
  service: string;
  version: string;
  environment: "staging" | "production";
  /**
   * "succeeded": the version went live at `finishedAt` and stayed until the next one went live.
   * "failed": the version never went live, the one before it kept running.
   * "rolled_back": the version went live at `finishedAt` and was taken out at `rolledBackAt`; from then on the version before it ran again.
   */
  status: "succeeded" | "failed" | "rolled_back";
  /** UTC. */
  startedAt: string;
  /** UTC. */
  finishedAt: string;
  /** UTC, null unless the status is "rolled_back". */
  rolledBackAt: string | null;
  deployedBy: string;
  /** null for staging, which needs no approval. */
  approvedBy: string | null;
  changeNumber: string | null;
}

declare const tools: {
  /** Lists the deployments of a service, newest first, 20 per page. Pages start at 1. */
  listDeployments(input: {
    /** Short name of the service, such as "refund-status". */
    service: string;
    environment?: Deployment["environment"];
    page?: number;
  }): Promise<{ deployments: Deployment[]; nextPage: number | null }>;
};
