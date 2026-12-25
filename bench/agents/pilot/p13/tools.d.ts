interface Host {
  id: string;
  name: string;
  /** Letter of the rack, such as "A". */
  rack: string;
  /** "retired" hosts are switched off. */
  status: "active" | "retired";
  memoryGb: number;
  os: string;
  kernel: string;
}

interface Service {
  id: string;
  name: string;
  /** 1 is the most critical, 3 the least. */
  tier: 1 | 2 | 3;
  /** The team that owns the service, or null if no team is entered. */
  teamId: string | null;
  repository: string | null;
}

interface Instance {
  id: string;
  serviceId: string;
  hostId: string;
  /** Only "running" instances serve traffic. "stopped" was switched off on purpose, "failed" crashed and was not restarted. */
  state: "running" | "stopped" | "failed";
  version: string;
  /** Last start, ISO date-time in UTC. */
  startedAt: string;
}

interface Shift {
  person: { name: string; email: string; phone: string | null };
  /** ISO date-time in UTC. */
  from: string;
  /** ISO date-time in UTC. The shift ends at this moment. */
  until: string;
}

declare const tools: {
  /** Lists the hosts in the data centre, all racks or one. */
  listHosts(input: { rack?: string }): Promise<{ hosts: Host[] }>;

  /** Lists all services in the service catalogue, or those of one team. */
  listServices(input: { teamId?: string }): Promise<{ services: Service[] }>;

  /** Lists service instances in every state, all of them or those of one host or one service. */
  listInstances(input: { hostId?: string; serviceId?: string }): Promise<{ instances: Instance[] }>;

  /**
   * Tells who is on call for a team at a given moment. `at` is an ISO date-time in UTC, such as "2026-01-31T09:00:00Z".
   * `shift` is null when nobody is on call then. Fails for an unknown team.
   */
  getOnCall(input: { teamId: string; at: string }): Promise<{ teamId: string; teamName: string; shift: Shift | null }>;
};
