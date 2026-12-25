interface ContractSummary {
  id: string;
  title: string;
  /** Name of the other company or person. */
  counterparty: string;
  kind: "nda" | "supply" | "service" | "lease" | "employment" | "loan" | "other";
  /** "draft": not signed by both sides yet. "active": signed and running. "expired": the end date has passed. "terminated": ended early. */
  status: "draft" | "active" | "expired" | "terminated";
  /** Date, YYYY-MM-DD. Null in drafts without a date. */
  startsOn: string | null;
  /** Last day of the contract, YYYY-MM-DD. Null if it has no fixed end. */
  endsOn: string | null;
}

interface Signatory {
  name: string;
  jobTitle: string | null;
  /** "us": signed for our company. "them": signed for the counterparty. */
  side: "us" | "them";
  /** Date, YYYY-MM-DD. Null if this person has not signed yet. */
  signedOn: string | null;
}

interface ContractDetails extends ContractSummary {
  signatories: Signatory[];
  fileName: string;
  pages: number;
  notes: string | null;
}

declare const tools: {
  /** Searches the contract folder. Finds contracts where every word of `text` occurs in the title or in the name of the counterparty; upper and lower case do not matter. Returns at most 25 results, newest start date first. */
  searchContracts(input: { text: string; kind?: ContractSummary["kind"] }): Promise<{ results: ContractSummary[] }>;

  /** Returns one contract with the people who sign it. */
  getContract(input: { id: string }): Promise<ContractDetails>;
};
