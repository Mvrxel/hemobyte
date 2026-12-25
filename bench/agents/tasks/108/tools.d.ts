interface Opportunity {
  id: string;
  name: string;
  accountName: string;
  region: "Northeast" | "Southeast" | "Midwest" | "Southwest" | "West";
  /** `won` and `lost` deals are closed, all others are still open. */
  stage: "qualification" | "proposal" | "negotiation" | "won" | "lost";
  /** Value in US dollars, without sales tax. `null` if nobody has entered an estimate; won deals always have a value. */
  amount: number | null;
  /** For won and lost deals the day on which the deal was closed, for open deals the expected day. YYYY-MM-DD. */
  closeDate: string;
  lostReason: "price" | "competitor" | "no budget" | "timing" | null;
  ownerName: string;
}

declare const tools: {
  /**
   * Lists sales opportunities, ordered by id, 100 per page. All filters are optional.
   * `closeDateFrom` and `closeDateTo` are dates (YYYY-MM-DD) and both days are included. The first page is 1.
   */
  listOpportunities(input: {
    region?: Opportunity["region"];
    stage?: Opportunity["stage"];
    closeDateFrom?: string;
    closeDateTo?: string;
    page?: number;
  }): Promise<{ opportunities: Opportunity[]; totalCount: number; nextPage: number | null }>;
};
