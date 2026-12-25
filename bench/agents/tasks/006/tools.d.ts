interface Issue {
  /** For example "FERN-198". */
  key: string;
  title: string;
  type: "bug" | "feature" | "chore";
  state: "open" | "closed";
  /** Set when the issue is closed. "done": the change was made and is part of the milestone's release. "wont_do": closed without any change. */
  resolution: "done" | "wont_do" | null;
  /** App version the issue is planned for or was released in, for example "2.4". null if it is not planned yet. */
  milestone: string | null;
  createdAt: string;
  closedAt: string | null;
}

interface Ticket {
  id: number;
  subject: string;
  /** null if the sender gave no name. */
  requesterName: string | null;
  /** Always in lower case. The same person always has the same address. */
  requesterEmail: string;
  receivedAt: string;
  status: "new" | "answered" | "closed";
  /** Key of the issue this ticket is about. null if it was never linked to one. */
  issueKey: string | null;
}

declare const tools: {
  /** Lists the issues of the app in the issue tracker, oldest first. Without filters it returns all of them. */
  listIssues(input: { milestone?: string; state?: Issue["state"] }): Promise<Issue[]>;

  /** Lists the messages in the support inbox, oldest first. Without filters it returns all of them. */
  listTickets(input: { status?: Ticket["status"]; issueKey?: string }): Promise<Ticket[]>;
};
