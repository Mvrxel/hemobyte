interface TenderSummary {
  id: string;
  title: string;
  department: string;
  /** `submitted`: the deadline for bids has passed and the bids are still sealed */
  stage: "preparation" | "published" | "submitted" | "evaluation" | "awarded" | "cancelled";
  /** UTC time */
  bidDeadline: string;
  /** Planned opening of the bids, UTC time */
  openingAt: string | null;
}

interface Tender extends TenderSummary {
  /** In GBP, without VAT, for the whole term */
  estimatedValue: number;
  /** The companies that handed in a bid */
  bidders: { companyName: string; companyNumber: string; receivedAt: string }[];
  /** The people who will evaluate the bids */
  panel: { personId: string; name: string; role: "chair" | "evaluator" | "adviser" }[];
}

interface Interest {
  id: string;
  /** Name of the organisation as the person wrote it */
  organisation: string;
  /** Number in the company register. `null` if the person left it out or if the organisation is not a company. */
  companyNumber: string | null;
  kind: "employment" | "consultancy" | "shareholding" | "directorship" | "family" | "voluntary";
  details: string;
  /** YYYY-MM-DD */
  startedOn: string | null;
  /** YYYY-MM-DD, `null` if the interest still exists */
  endedOn: string | null;
  /** YYYY-MM-DD */
  declaredOn: string;
}

declare const tools: {
  /** Finds tenders by words in the title. Without `query` it returns all tenders of the last two years. */
  searchTenders(input: { query?: string }): Promise<{ tenders: TenderSummary[] }>;

  /** Returns one tender with its bidders and evaluation panel. */
  getTender(input: { tenderId: string }): Promise<Tender>;

  /** Returns everything that one employee has declared in the register of interests, current and past. The list is empty if there is nothing to declare. */
  getDeclaredInterests(input: { personId: string }): Promise<{ personId: string; lastReviewedOn: string; interests: Interest[] }>;
};
