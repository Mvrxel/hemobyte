interface Vm {
  id: string;
  name: string;
  /** What the machine is used for, null when it was never filled in. */
  application: "core-banking" | "online-banking" | "cards" | "loans" | "branch-systems" | "office" | "infrastructure" | null;
  powerState: "on" | "off";
  cpuCount: number;
  memoryGb: number;
}

interface Snapshot {
  id: string;
  vmId: string;
  name: string;
  description: string | null;
  /** UTC, such as "2026-01-31T18:00:00Z". */
  createdAt: string;
  createdBy: string;
  sizeGb: number;
}

declare const tools: {
  /** Lists all virtual machines. */
  listVms(input: {}): Promise<{ vms: Vm[] }>;

  /** Lists the snapshots of all machines, oldest first, 25 at a time. Pass `nextCursor` as `cursor` to get the following ones. Deleting snapshots does not disturb the cursor. */
  listSnapshots(input: { cursor?: string }): Promise<{ snapshots: Snapshot[]; nextCursor: string | null }>;

  /**
   * Deletes one snapshot for good and gives its space back to the datastore.
   * Fails with "503 Storage manager busy, try again" when too much is going on; nothing was deleted then.
   * Fails with "423 Snapshot is locked: ..." while another program uses the snapshot, and with "404 Snapshot not found" when it does not exist.
   */
  deleteSnapshot(input: { snapshotId: string }): Promise<{ snapshotId: string; freedGb: number }>;
};
