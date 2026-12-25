interface Company {
  code: string;
  name: string;
  country: string;
  currency: string;
}

interface CloseTask {
  id: string;
  /** The month that is being closed, e.g. "2026-11". */
  period: string;
  companyCode: string;
  title: string;
  /** User id. null when nobody has been assigned. */
  ownerId: string | null;
  /** Calendar date by which the task has to be done. */
  dueOn: string;
  /**
   * "in_review": the work is finished and a second person still has to check it, so the task is not done yet.
   * "not_applicable": the company does not have to do this task in this period.
   */
  status: "not_started" | "in_progress" | "in_review" | "done" | "not_applicable";
  /** Calendar date, null until the task is done. */
  completedOn: string | null;
}

declare const tools: {
  /** Lists the companies that take part in the month-end close. */
  listCompanies(input: {}): Promise<{ companies: Company[] }>;

  /** Lists tasks of the close checklist, 40 per page. `page` starts at 1. `nextPage` is null on the last page. */
  listCloseTasks(input: { period: string; companyCode?: string; page?: number }): Promise<{ tasks: CloseTask[]; nextPage: number | null }>;

  /** Gets user profiles by id, at most 10 ids per call. */
  getUsers(input: { ids: string[] }): Promise<{ users: { id: string; name: string; email: string; title: string | null }[] }>;

  /** Lists the chat channels of the finance workspace. */
  listChannels(input: { includeArchived?: boolean }): Promise<{ channels: { id: string; name: string; archived: boolean; memberCount: number }[] }>;

  /** Posts a message to a channel as the person who is signed in. Line breaks are kept. */
  postMessage(input: { channelId: string; text: string }): Promise<{ messageId: string; channelId: string }>;
};
