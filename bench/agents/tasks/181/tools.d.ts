interface Client {
  id: string;
  name: string;
  contactName: string;
  email: string;
  /** What the client pays for hosting, in euros without VAT. Null if nothing was agreed. */
  hostingFee: { amount: number; per: "month" | "year" } | null;
  clientSince: string;
}

interface Project {
  id: string;
  name: string;
  clientId: string;
  /** The tag that marks this project's lines on the hosting bill. */
  tag: string;
  /** An archived project gets no more work. Its website can still be online. */
  status: "active" | "archived";
}

interface BillLine {
  id: string;
  description: string;
  kind: "server" | "database" | "storage" | "backup" | "traffic" | "domain" | "credit";
  projectTag: string | null;
  /** In euros without VAT. Credits are negative. */
  amount: number;
}

declare const tools: {
  /** Lists all clients from the address book. */
  listClients(input: {}): Promise<{ clients: Client[] }>;
  /** Lists all projects. A client can have several. */
  listProjects(input: { status?: Project["status"] }): Promise<{ projects: Project[] }>;
  /** Returns the bill of the hosting company for one month, such as "2026-01". Throws if there is no bill for that month yet. */
  getHostingBill(input: { month: string }): Promise<{ month: string; invoiceNumber: string; lines: BillLine[]; total: number }>;
};
