interface BugRow {
  /** Row number in the sheet. Row 1 holds the headings. */
  row: number;
  /** Column "Found by". */
  foundBy: string | null;
  /** Column "Title". */
  title: string | null;
  /** Column "What happened". */
  whatHappened: string | null;
  /** Column "Priority". */
  priority: "High" | "Normal" | "Low" | null;
  /** Column "Issue": the key of the issue in the tracker, such as "BOAT-12". */
  issue: string | null;
}

interface Issue {
  /** Such as "BOAT-12". */
  key: string;
  project: "BOAT" | "WEB";
  type: "bug" | "task" | "idea";
  title: string;
  description: string | null;
  priority: "urgent" | "normal" | "low";
  status: "open" | "closed";
  reporter: string;
  createdAt: string;
}

declare const tools: {
  /** Reads all filled rows of one tab of the club's bug sheet. People type into it by hand. */
  readBugSheet(input: { tab: string }): Promise<{ tab: string; rows: BugRow[] }>;
  /** Writes into cells of one tab of the bug sheet and replaces what was there. At most 10 cells per call. */
  writeCells(input: { tab: string; cells: { row: number; column: "Found by" | "Title" | "What happened" | "Priority" | "Issue"; value: string }[] }): Promise<{ updatedCells: number }>;
  /** Lists the issues of a project in the tracker, newest first, 20 per page, starting with page 1. BOAT is the boat booking app, WEB is the club's website. */
  listIssues(input: { project: Issue["project"]; status?: Issue["status"]; page?: number }): Promise<{ issues: Issue[]; nextPage: number | null }>;
  /** Creates an open issue in the tracker and returns it with its new key. */
  createIssue(input: { project: Issue["project"]; type: Issue["type"]; title: string; description?: string; priority: Issue["priority"] }): Promise<Issue>;
};
