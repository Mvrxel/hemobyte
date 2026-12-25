interface TimeEntry {
  id: string;
  /** The day the work was done, YYYY-MM-DD. */
  date: string;
  person: string;
  projectId: string;
  minutes: number;
  billable: boolean;
  note: string | null;
}

interface Project {
  id: string;
  name: string;
  /** Null for the studio's own internal projects. */
  clientId: string | null;
  status: "open" | "closed";
}

interface Client {
  id: string;
  name: string;
  contactName: string;
  contactEmail: string | null;
  city: string;
}

interface ClientContract {
  id: string;
  clientId: string;
  title: string;
  /** "draft": not sent. "sent": waiting for the client's signature. "signed": signed by both sides. A contract keeps the status "signed" after its end date. */
  status: "draft" | "sent" | "signed";
  /** First day covered, YYYY-MM-DD. */
  startsOn: string;
  /** Last day covered, YYYY-MM-DD. Null if the contract runs until someone ends it. */
  endsOn: string | null;
  signedOn: string | null;
}

declare const tools: {
  /** Time tracker: lists the time entries of the whole studio from `from` to `to`, both days included, oldest first, 50 per page. The first page is 1. */
  listTimeEntries(input: { from: string; to: string; page?: number }): Promise<{ entries: TimeEntry[]; page: number; pageCount: number }>;

  /** Time tracker: lists all projects, open and closed. */
  listProjects(input: {}): Promise<{ projects: Project[] }>;

  /** Address book: lists all clients. */
  listClients(input: {}): Promise<{ clients: Client[] }>;

  /** Contract folder: lists client contracts in any status, for one client or for all of them. A contract covers all projects of the client. */
  listContracts(input: { clientId?: string }): Promise<{ contracts: ClientContract[] }>;
};
