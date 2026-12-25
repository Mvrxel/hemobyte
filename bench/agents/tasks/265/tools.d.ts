interface Institution {
  id: string;
  name: string;
  city: string;
  country: string;
  vatId: string | null;
  billingEmail: string;
  /** True for the university that uses this system. */
  isOwn: boolean;
}

interface ProjectParticipant {
  id: string;
  name: string;
  institutionId: string;
  role: "student" | "lecturer";
  /** "withdrawn" people registered but did not come. */
  status: "attended" | "withdrawn";
  /** Nights slept at the hostel. */
  nights: number;
}

interface SupplierBill {
  id: string;
  supplier: string;
  category: "hostel" | "coach" | "excursion" | "catering" | "materials";
  description: string;
  issuedOn: string;
  /** Euros, without VAT. */
  net: number;
  vatRatePercent: number;
  /** Euros including VAT: the amount to pay. Negative for a credit note. */
  gross: number;
  /** "void" bills were withdrawn by the supplier and never paid. */
  status: "paid" | "void";
}

declare const tools: {
  /** Lists the universities the international office works with, including our own. */
  listInstitutions(input: {}): Promise<{ institutions: Institution[] }>;

  /** Lists everyone who registered for a project. Fails if the project is unknown. */
  listProjectParticipants(input: { projectId: string }): Promise<{ participants: ProjectParticipant[] }>;

  /** Lists all supplier bills and credit notes booked on a project. Fails if the project is unknown. */
  listProjectBills(input: { projectId: string }): Promise<{ bills: SupplierBill[] }>;

  /** Creates a draft invoice to another institution. It is not sent until someone in finance releases it. `amount` is in euros with at most two decimals; `dueDate` is YYYY-MM-DD. */
  createDraftInvoice(input: {
    institutionId: string;
    projectId: string;
    description: string;
    amount: number;
    dueDate: string;
  }): Promise<{ invoiceId: string; status: "draft" }>;
};
