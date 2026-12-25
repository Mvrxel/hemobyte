interface InventoryServer {
  assetId: string;
  /** Short host name in lower case, without the domain, such as "dns01". */
  hostname: string;
  environment: "production" | "staging" | "test";
  /** "in_build" servers are not handed over yet, "decommissioned" servers are switched off for good. */
  lifecycle: "in_build" | "in_service" | "decommissioned";
  operatingSystem: string;
  location: string;
  /** null when nobody has claimed the server yet. */
  teamId: string | null;
  commissionedOn: string | null;
}

interface MonitoredHost {
  hostId: string;
  /** The name as it was typed in when the host was added: the short name or the full name with the domain (such as "dns01.northfield.example"), in upper or lower case. */
  name: string;
  group: "servers" | "network" | "facilities";
  /** false when all checks for this host are switched off. */
  checksEnabled: boolean;
  /** Result of the last check, null when the checks are switched off. */
  state: "ok" | "warning" | "critical" | null;
}

interface Team {
  id: string;
  name: string;
  leadName: string;
  leadEmail: string;
  phone: string | null;
}

declare const tools: {
  /** Lists the servers in the IT inventory, 50 per page. Pages start at 1. */
  listInventoryServers(input: { environment?: InventoryServer["environment"]; page?: number }): Promise<{ servers: InventoryServer[]; nextPage: number | null; total: number }>;

  /** Lists all hosts that are set up in the monitoring system, 50 per page. Pages start at 1. */
  listMonitoredHosts(input: { page?: number }): Promise<{ hosts: MonitoredHost[]; nextPage: number | null; total: number }>;

  /** Lists the teams of the IT department. */
  listTeams(input: {}): Promise<{ teams: Team[] }>;

  /** Posts a message to a chat channel. `channel` is the name with the leading "#". Line breaks in `text` are kept. */
  postMessage(input: { channel: string; text: string }): Promise<{ messageId: string; channel: string }>;
};
