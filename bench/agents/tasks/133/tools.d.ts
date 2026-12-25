interface Website {
  id: string;
  name: string;
  /** Without "www". */
  domain: string;
  platform: "wordpress" | "gallery";
  diskMb: number;
}

interface Backup {
  id: string;
  websiteId: string;
  kind: "nightly" | "manual";
  /** ISO date and time in UTC. */
  startedAt: string;
  /** "complete": files and database were saved. "incomplete": a part is missing. "failed": nothing was saved. */
  status: "complete" | "incomplete" | "failed";
  /** Size in megabytes (1000 MB are 1 GB), null if nothing was saved. */
  sizeMb: number | null;
  note: string | null;
}

declare const tools: {
  /** Lists the websites in the hosting account. */
  listWebsites(input: {}): Promise<{ websites: Website[] }>;

  /** Lists the backups of one website, newest first, 15 per page. The first page is 1, `nextPage` is null on the last one. */
  listBackups(input: { websiteId: string; page?: number }): Promise<{ backups: Backup[]; nextPage: number | null }>;
};
