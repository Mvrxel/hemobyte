interface InvoiceLine {
  position: number;
  /** The server or volume that the line is for, or null for costs of the whole account. */
  resourceId: string | null;
  description: string;
  /** Euros without VAT. Negative for credits. */
  netAmount: number;
}

interface ProviderInvoice {
  number: string;
  /** The month that the invoice covers, such as "2026-08". */
  month: string;
  /** ISO date. */
  issuedOn: string;
  currency: "EUR";
  /** Sum of all lines in euros without VAT. */
  netTotal: number;
  lines: InvoiceLine[];
}

interface Resource {
  id: string;
  name: string;
  type: "server" | "volume";
  /** Label of the client that the resource belongs to, same as `label` of the client. null: shared, belongs to no client. */
  clientLabel: string | null;
  /** ISO date. */
  createdAt: string;
  /** ISO date, null while the resource exists. */
  deletedAt: string | null;
}

interface Client {
  id: string;
  name: string;
  /** Short name that is used to label the client's servers and volumes. */
  label: string;
  email: string | null;
  /** ISO date. */
  since: string;
}

declare const tools: {
  /** Gets the invoice of the hosting provider for one month, given as "YYYY-MM". Fails if there is none for that month. */
  getProviderInvoice(input: { month: string }): Promise<ProviderInvoice>;

  /** Lists the servers and volumes in the hosting account. Deleted ones are left out unless `includeDeleted` is true. */
  listResources(input: { includeDeleted?: boolean }): Promise<{ resources: Resource[] }>;

  /** Lists all clients in the address book, also former ones. */
  listClients(input: {}): Promise<{ clients: Client[] }>;
};
