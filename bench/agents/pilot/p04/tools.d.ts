interface Client {
  id: string;
  name: string;
  contact: string;
  email: string;
  /** Two-letter country code, for example "GB" for the United Kingdom or "DE" for Germany. */
  country: string;
  vatNumber: string | null;
  /** Days that the client has to pay an invoice. */
  paymentDays: number;
}

interface Project {
  id: string;
  name: string;
  /** Null for work inside the studio that no client pays for. */
  clientId: string | null;
  /** Price per hour in pounds, without VAT. Null for work inside the studio. */
  hourlyRate: number | null;
  status: "active" | "finished";
}

interface TimeEntry {
  id: string;
  projectId: string;
  person: string;
  /** Day of the work, as YYYY-MM-DD. */
  date: string;
  minutes: number;
  /** False for work that the client does not pay for. */
  billable: boolean;
  note: string;
}

interface Expense {
  id: string;
  projectId: string;
  person: string;
  /** As YYYY-MM-DD. */
  date: string;
  description: string;
  /** In pounds, without VAT. */
  amount: number;
  /** True if we pass the expense on to the client, false if the studio pays for it. */
  passOn: boolean;
}

interface InvoiceLine {
  description: string;
  /** Amount in pounds without VAT, rounded to the penny. Negative for a discount. */
  amount: number;
}

interface InvoiceDraft {
  id: string;
  clientId: string;
  status: "draft";
  periodFrom: string;
  periodTo: string;
  lines: InvoiceLine[];
  vatPercent: number;
  /** Sum of the lines in pounds. */
  net: number;
  /** VAT in pounds, rounded to the penny. */
  vat: number;
  /** Net plus VAT in pounds. */
  total: number;
}

declare const tools: {
  /** Lists all clients of the studio. */
  listClients(input: {}): Promise<{ clients: Client[] }>;

  /** Lists the projects of all clients, or of one client. */
  listProjects(input: { clientId?: string }): Promise<{ projects: Project[] }>;

  /** Lists the time entries from day `from` to day `to`, both included (YYYY-MM-DD), oldest first, 25 per page. Can be limited to one project. */
  listTimeEntries(input: { from: string; to: string; projectId?: string; page?: number }): Promise<{ entries: TimeEntry[]; nextPage: number | null }>;

  /** Lists the expenses from day `from` to day `to`, both included (YYYY-MM-DD), oldest first. */
  listExpenses(input: { from: string; to: string }): Promise<{ expenses: Expense[] }>;

  /** Saves an invoice as a draft and returns it with net, VAT and total worked out from the lines. Nothing is sent to the client. Throws if the client does not exist or if there are no lines. */
  createInvoiceDraft(input: { clientId: string; periodFrom: string; periodTo: string; lines: InvoiceLine[]; vatPercent: 0 | 20 }): Promise<InvoiceDraft>;
};
