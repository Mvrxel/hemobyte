interface Volume {
  id: string;
  server: string;
  serverRole: "file" | "database" | "web" | "mail" | "backup";
  driveLetter: string;
  label: string;
  /** Total size in GB. */
  sizeGb: number;
  /** Free space in GB at the last report, null when the server has not reported for more than a day. */
  freeGb: number | null;
  /** UTC. */
  lastReportAt: string;
}

declare const tools: {
  /** Lists the disk volumes of all monitored servers with their size and free space, sorted by server and drive letter. */
  listVolumes(input: { serverRole?: Volume["serverRole"] }): Promise<{ volumes: Volume[] }>;
};
