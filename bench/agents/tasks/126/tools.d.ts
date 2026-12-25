interface GardenTask {
  id: string;
  title: string;
  /** "todo" and "doing" are still open. "dropped" means that nobody has to do it any more. */
  status: "todo" | "doing" | "done" | "dropped";
  /** Last day on which the job should be done, for example "2026-04-11". null if there is no date. */
  dueOn: string | null;
  /** Ids of the members who took the job on. Empty if nobody has. */
  memberIds: string[];
  createdOn: string;
}

interface Member {
  id: string;
  firstName: string;
  lastName: string;
  /** Number of the plot. null for helpers without a plot. */
  plot: number | null;
  email: string | null;
  /** Mobile number that can get text messages. */
  mobile: string | null;
}

declare const tools: {
  /** Lists the shared jobs of the allotment association in the order in which they were added, 20 per page. `page` starts at 1. */
  listTasks(input: { status?: GardenTask["status"]; page?: number }): Promise<{ tasks: GardenTask[]; page: number; totalPages: number }>;

  /** Lists all members of the association by last name. */
  listMembers(input: {}): Promise<Member[]>;

  /**
   * Sends an email in the name of the user. `body` is plain text.
   * Now and then the mail service is busy and the call fails with "Mail service busy, message not sent". The same call can then be made again at once.
   */
  sendEmail(input: { to: string; subject: string; body: string }): Promise<{ messageId: string }>;

  /** Sends a text message in the name of the user, at most 480 characters. */
  sendTextMessage(input: { to: string; text: string }): Promise<{ messageId: string }>;
};
