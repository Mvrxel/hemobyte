interface User {
  id: string;
  displayName: string;
  email: string;
  jobTitle: string | null;
  /** "suspended" accounts cannot sign in. */
  status: "active" | "suspended";
  /** UTC. */
  lastSignInAt: string | null;
}

interface ActivityEvent {
  id: string;
  /** Time of the event in UTC. The office is in Leeds, where the clocks show UTC in winter. */
  at: string;
  userId: string;
  /** "sign_in" is the only action without a file. "share" gives someone else access to the file. */
  action: "sign_in" | "view" | "download" | "edit" | "share" | "delete";
  fileName: string | null;
  folder: string | null;
  /** For "share": the email address the file was shared with. Otherwise null. */
  sharedWith: string | null;
  ipAddress: string;
}

declare const tools: {
  /** Lists the accounts in the firm's file storage, active and suspended. */
  listUsers(input: {}): Promise<{ users: User[] }>;

  /**
   * Activity log of the file storage for all accounts, newest first, 50 events per page. `from` and `to` are days
   * (YYYY-MM-DD, both included). To get the next page, pass `nextCursor` as `cursor` with the same days; it is null on the last page.
   */
  listActivity(input: { from: string; to?: string; cursor?: string }): Promise<{ events: ActivityEvent[]; nextCursor: string | null }>;
};
