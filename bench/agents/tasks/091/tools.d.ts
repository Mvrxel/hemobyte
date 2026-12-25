interface Ticket {
  /** Such as "MENU-412". */
  key: string;
  title: string;
  kind: "feature" | "bug" | "chore";
  status: "todo" | "in_progress" | "in_review" | "done" | "wont_do";
  /** Name of the version the ticket is planned for, such as "1.8". */
  milestone: string | null;
  assigneeId: string | null;
  estimatePoints: number | null;
  updatedAt: string;
}

interface PullRequest {
  number: number;
  title: string;
  authorId: string;
  /** "closed" means closed without merging. */
  state: "open" | "merged" | "closed";
  /** Keys of the tickets that the pull request belongs to. */
  ticketKeys: string[];
  branch: string;
  createdAt: string;
  mergedAt: string | null;
}

interface Member {
  id: string;
  name: string;
  role: string;
  email: string;
  active: boolean;
}

declare const tools: {
  /** Lists the tickets of a milestone in order of their number. Leave out `status` to get all of them. */
  listTickets(input: { milestone: string; status?: Ticket["status"] }): Promise<{ tickets: Ticket[] }>;
  /** Lists the pull requests of the product, newest first, 25 per page, starting with page 1. */
  listPullRequests(input: { state?: PullRequest["state"]; page?: number }): Promise<{ pullRequests: PullRequest[]; nextPage: number | null }>;
  /** Lists everyone in the company's workspace. */
  listMembers(input: {}): Promise<{ members: Member[] }>;
  /** Sends a private chat message to one member. */
  sendDirectMessage(input: { memberId: string; text: string }): Promise<{ messageId: string; sentAt: string }>;
};
