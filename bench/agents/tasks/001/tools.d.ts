interface Deployment {
  id: string;
  project: "family-calendar" | "recipe-box" | "allotment-diary";
  /** Counts up by one with every deployment of the project, also with failed ones and previews. */
  version: number;
  /** "production" is the public address of the site. "preview" is a private test address. */
  target: "production" | "preview";
  /** "ready": built and put live at its target. "error": the build failed, nothing changed. "cancelled": stopped before it was done, nothing changed. */
  status: "ready" | "error" | "cancelled";
  branch: string;
  commitId: string;
  commitMessage: string;
  /** UTC. */
  createdAt: string;
  buildSeconds: number;
  url: string;
}

declare const tools: {
  /** Lists the deployments of one website of this hosting account, newest first. `limit` is 20 if left out and 100 at most. */
  listDeployments(input: { project: Deployment["project"]; limit?: number }): Promise<{ deployments: Deployment[] }>;
};
