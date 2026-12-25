interface Contract {
  id: string;
  title: string;
  programme: string;
  /** "in_tender" means that no supplier has been chosen yet; "awarded" that the board has decided; "signed" that both sides have signed. */
  status: "in_tender" | "awarded" | "signed" | "cancelled";
  supplier: string | null;
  /** Estimated value in euros without VAT. */
  estimatedValue: number;
  /** First day of the contract, "YYYY-MM-DD". */
  startDate: string;
  durationMonths: number;
  buyer: string;
}

declare const tools: {
  /** Lists contracts from the contract register, ordered by id. `programme` finds contracts whose programme name contains the given text. */
  listContracts(input: { programme?: string; status?: Contract["status"] }): Promise<{ contracts: Contract[] }>;

  /** Lists the public holidays in Ireland for one calendar year, in order of date. Available for 2025 to 2027. */
  listPublicHolidays(input: { year: number }): Promise<{ holidays: { date: string; name: string }[] }>;
};
