interface Team {
  id: string;
  name: string;
  leadUserId: string;
  chatChannel: string | null;
}

interface Service {
  id: string;
  name: string;
  teamId: string;
  /** 1 is the most critical. */
  tier: 1 | 2 | 3;
  /** "retired" services have been switched off. */
  lifecycle: "active" | "retired";
  description: string | null;
}

interface Deployment {
  id: string;
  serviceId: string;
  environment: "staging" | "production";
  /** Major, minor and patch number, for example "4.12.0". */
  version: string;
  /**
   * "succeeded": the version went live and stayed until the next successful deployment.
   * "failed": the version never went live.
   * "rolled_back": the version was live for a short time and was then taken back, so the version before it is live again. No extra deployment is recorded for that.
   */
  status: "succeeded" | "failed" | "rolled_back";
  /** UTC */
  deployedAt: string;
  /** Id of the user who started the deployment. */
  deployedBy: string;
  changeTicket: string | null;
}

interface User {
  id: string;
  name: string;
  email: string;
  teamId: string | null;
}

declare const tools: {
  /** Lists all teams in the service catalogue. */
  listTeams(input: {}): Promise<{ teams: Team[] }>;

  /** Lists the services in the catalogue, by name. */
  listServices(input: { teamId?: string }): Promise<{ services: Service[] }>;

  /** Lists the deployments of one service, newest first. `limit` is 10 if left out and can be at most 50. Fails if the service does not exist. */
  listDeployments(input: { serviceId: string; environment?: Deployment["environment"]; limit?: number }): Promise<{ deployments: Deployment[] }>;

  /** Returns one user. Fails if the id is unknown. */
  getUser(input: { userId: string }): Promise<User>;
};
