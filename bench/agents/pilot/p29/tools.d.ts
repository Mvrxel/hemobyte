interface Contract {
  id: string;
  title: string;
  /** The other party: the supplier or the customer. */
  counterparty: string;
  type: "supplier" | "customer";
  department: string;
  /** Email address of the person in charge. */
  owner: string;
  /** "active" is signed and in force today. "expired" has passed its end date, "terminated" was ended early. */
  status: "draft" | "active" | "expired" | "terminated";
  /** Calendar date, YYYY-MM-DD. */
  startDate: string;
  /** Calendar date, YYYY-MM-DD; null if the contract is open-ended. */
  endDate: string | null;
  /** In euros per year; null if there is no fixed amount. */
  annualValue: number | null;
  /** Whether the other party handles personal data for us, or we for them. */
  involvesPersonalData: boolean;
  /** Date (YYYY-MM-DD) when the data processing agreement was signed; null if there is no signed one. */
  dpaSignedOn: string | null;
}

declare const tools: {
  /** Lists contracts in order of their id, 20 per page, starting with page 1. All filters are optional and can be combined. `nextPage` is null on the last page. */
  listContracts(input: {
    type?: Contract["type"];
    status?: Contract["status"];
    department?: string;
    page?: number;
  }): Promise<{ contracts: Contract[]; total: number; nextPage: number | null }>;
};
