interface Contract {
  id: string;
  title: string;
  counterparty: string;
  type: "service" | "purchase" | "lease" | "nda";
  status: "draft" | "active" | "ended";
  owner: string;
  /** Days within which we pay an invoice. `null` if the contract has no payments. */
  paymentTermsDays: number | null;
  startDate: string;
  endDate: string | null;
}

interface Change {
  id: string;
  contractId: string;
  /** UTC time */
  changedAt: string;
  changedBy: { userId: string; name: string; department: string };
  /** The field of the contract that was changed. `document` means that a file was added or replaced. */
  field: "title" | "status" | "owner" | "paymentTermsDays" | "startDate" | "endDate" | "annualValue" | "noticePeriodDays" | "contactPerson" | "document" | "tags";
  /** Value before the change, written as text, for example "30". `null` if the field was empty. */
  oldValue: string | null;
  /** Value after the change, written as text. `null` if the field was emptied. */
  newValue: string | null;
  /** What the person wrote about the change. `null` if they wrote nothing. */
  comment: string | null;
}

declare const tools: {
  /** Finds contracts by a part of the title or of the counterparty's name. Upper and lower case are the same. */
  searchContracts(input: { query: string }): Promise<{ contracts: Contract[] }>;

  /** Returns the change history of one contract, newest change first, 20 per page. The first page is 1. */
  getChangeHistory(input: { contractId: string; page?: number }): Promise<{ changes: Change[]; nextPage: number | null }>;
};
