interface Server {
  id: string;
  name: string;
  region: string;
  diskGb: number;
  status: "running" | "off";
}

interface Snapshot {
  id: string;
  serverId: string;
  /** ISO date and time in UTC. */
  createdAt: string;
  /** Space that the snapshot takes up and that is billed, in GB. */
  sizeGb: number;
  description: string | null;
  /** Set by hand in the control panel. A protected snapshot cannot be deleted. */
  protected: boolean;
}

declare const tools: {
  /** Lists the servers in the account. */
  listServers(input: {}): Promise<{ servers: Server[] }>;

  /** Lists snapshots, newest first, 25 per page, of all servers or of one. The first page is 1. `total` counts all pages. */
  listSnapshots(input: { serverId?: string; page?: number }): Promise<{ snapshots: Snapshot[]; total: number; nextPage: number | null }>;

  /**
   * Deletes one snapshot for good. The error message starts with "busy:" if the storage is busy for a moment; the same call works a little later.
   * It starts with "protected:" or "not_found:" if the snapshot cannot be deleted at all.
   */
  deleteSnapshot(input: { snapshotId: string }): Promise<{ id: string; deleted: true }>;
};
