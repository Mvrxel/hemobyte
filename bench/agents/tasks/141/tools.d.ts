interface Supplier {
  id: string;
  name: string;
  vatNumber: string;
  paymentTermsDays: number;
  active: boolean;
}

interface Invoice {
  id: string;
  supplierId: string;
  /** The number the supplier has given to the invoice. */
  number: string;
  /** First and last day of the period that is billed, "YYYY-MM-DD". */
  periodStart: string;
  periodEnd: string;
  issuedOn: string;
  dueOn: string;
  currency: "EUR";
  /** Amounts in euros. `gross` is `net` plus `vat`. */
  net: number;
  vat: number;
  gross: number;
  status: "received" | "approved" | "paid" | "disputed";
}

interface Contractor {
  /** The same id is used as `personId` in time entries. */
  id: string;
  name: string;
  role: string;
  supplierId: string;
  startDate: string;
  endDate: string | null;
}

interface TimeEntry {
  id: string;
  /** An employee ("E-...") or a contractor ("C-..."). */
  personId: string;
  projectId: string;
  /** "YYYY-MM-DD" */
  date: string;
  /** In steps of a quarter of an hour, e.g. 7.25. */
  hours: number;
  status: "submitted" | "approved" | "rejected";
  note: string | null;
}

interface Project {
  id: string;
  name: string;
  costCentre: string;
  owner: string;
  status: "active" | "closed";
}

declare const tools: {
  /** Finds suppliers whose name contains the given text. */
  searchSuppliers(input: { query: string }): Promise<{ suppliers: Supplier[] }>;

  /** Lists the invoices of a supplier, newest first. */
  listInvoices(input: { supplierId: string }): Promise<{ invoices: Invoice[] }>;

  /** Lists the people who work or have worked for us through a supplier. */
  listContractors(input: { supplierId: string }): Promise<{ contractors: Contractor[] }>;

  /**
   * Lists time entries of employees and contractors, oldest first, 100 per page. `from` and `to` are days, "YYYY-MM-DD",
   * and both are included. `nextPage` is null on the last page.
   */
  listTimeEntries(input: {
    from: string;
    to: string;
    personId?: string;
    projectId?: string;
    page?: number;
  }): Promise<{ entries: TimeEntry[]; nextPage: number | null }>;

  /** Lists all projects of the portfolio. */
  listProjects(input: { status?: Project["status"] }): Promise<{ projects: Project[] }>;
};
