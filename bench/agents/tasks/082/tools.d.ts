interface Agency {
  id: string;
  name: string;
  contactName: string;
  contactEmail: string;
  contractUntil: string | null;
}

interface Hire {
  employeeId: string;
  fullName: string;
  jobTitle: string;
  department: string;
  /** Gross yearly salary in the employment contract, in pounds. */
  annualSalary: number;
  startedOn: string;
  /** Last day of employment, `null` if the person still works here. */
  leftOn: string | null;
  /** How the person was found. */
  channel: "agency" | "employee_referral" | "careers_page" | "internal_move";
  /** Set only if `channel` is `agency`. */
  agencyId: string | null;
}

interface InvoiceLine {
  position: number;
  employeeId: string;
  description: string;
  /** Pounds, without VAT. */
  netAmount: number;
}

interface Invoice {
  number: string;
  agencyId: string;
  issuedOn: string;
  dueOn: string;
  status: "received" | "approved" | "paid" | "disputed";
  lines: InvoiceLine[];
  netTotal: number;
  vatAmount: number;
  grossTotal: number;
}

declare const tools: {
  /** Lists the recruitment agencies we have a contract with. */
  listAgencies(input: {}): Promise<{ agencies: Agency[] }>;

  /** Gets one invoice from a recruitment agency by its number. All amounts are in pounds. */
  getInvoice(input: { invoiceNumber: string }): Promise<Invoice>;

  /** Lists everyone whose first day was in the given period, both days included (YYYY-MM-DD), sorted by first day. */
  listHires(input: { startedFrom: string; startedTo: string }): Promise<{ hires: Hire[] }>;
};
