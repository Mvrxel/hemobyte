interface Reviewer {
  /** User name in the code hosting service. */
  login: string;
  /** "requested" means that the person was asked for a review and has not answered yet. */
  state: "requested" | "approved" | "changes_requested" | "commented";
}

interface PullRequest {
  id: string;
  repository: string;
  number: number;
  title: string;
  /** User name of the author. */
  author: string;
  draft: boolean;
  reviewers: Reviewer[];
  /** UTC */
  createdAt: string;
  url: string;
}

interface User {
  login: string;
  name: string;
  email: string;
  jobTitle: string | null;
}

interface Absence {
  id: string;
  employeeName: string;
  employeeEmail: string;
  type: "holiday" | "parental_leave" | "training";
  /** Only "approved" absences take place. "requested" ones are not decided yet. */
  status: "requested" | "approved" | "cancelled";
  /** Calendar day */
  firstDay: string;
  /** Calendar day, included in the absence. */
  lastDay: string;
  /** The first working day after the absence. */
  backOn: string;
}

declare const tools: {
  /** Lists all open pull requests in the repositories of your team, newest first. */
  listOpenPullRequests(input: { repository?: string }): Promise<{ pullRequests: PullRequest[] }>;

  /** Returns a user of the code hosting service. Fails if the user name is unknown. */
  getUser(input: { login: string }): Promise<User>;

  /** Lists the absences in your department that touch the days from `from` to `to`, both included. */
  listAbsences(input: { from: string; to: string }): Promise<{ absences: Absence[] }>;

  /** Sends a chat message to one colleague, in your name. Fails if nobody has this email address. */
  sendChatMessage(input: { toEmail: string; text: string }): Promise<{ messageId: string; sentAt: string }>;
};
