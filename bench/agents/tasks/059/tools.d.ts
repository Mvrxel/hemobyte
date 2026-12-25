interface Project {
  id: string;
  name: string;
  schoolCode: string | null;
  phase: "planning" | "construction" | "closeout" | "closed";
  /** Budget approved by the school board, in US cents */
  approvedBudgetCents: number;
  boardApprovalDate: string | null;
  projectManager: string;
}

interface Contract {
  id: string;
  projectId: string;
  number: string;
  vendor: string;
  scope: string;
  /**
   * `draft`: being written. `out_for_signature`: sent to the vendor, not signed by both sides yet.
   * `signed`: signed by both sides. `cancelled`: withdrawn before it was signed.
   */
  status: "draft" | "out_for_signature" | "signed" | "cancelled";
  /** YYYY-MM-DD, `null` until both sides have signed */
  signedOn: string | null;
  /** Contract sum at signing, in US cents. Change orders are not included. */
  originalValueCents: number;
  /** Percent of each payment that is held back until completion */
  retainagePercent: number;
}

interface ChangeOrder {
  id: string;
  contractId: string;
  /** Number within the contract: 1, 2, 3 ... */
  number: number;
  description: string;
  /** Change to the contract sum, in US cents. Negative when work was taken out. */
  amountCents: number;
  status: "proposed" | "approved" | "rejected";
  /** YYYY-MM-DD */
  submittedOn: string;
  /** YYYY-MM-DD, `null` while the change order is still proposed */
  decidedOn: string | null;
}

declare const tools: {
  /** Lists all capital projects of the school district. */
  listProjects(input: {}): Promise<{ projects: Project[] }>;

  /** Lists the contracts of one project, in every status. */
  listContracts(input: { projectId: string }): Promise<{ contracts: Contract[] }>;

  /** Lists the change orders of one contract, in every status. The list is empty if there are none. */
  listChangeOrders(input: { contractId: string }): Promise<{ changeOrders: ChangeOrder[] }>;
};
