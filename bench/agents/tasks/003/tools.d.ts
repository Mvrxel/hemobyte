type Stage = "inquiry" | "site_visit" | "quote_sent" | "won" | "lost";

interface Deal {
  id: string;
  title: string;
  contact: { name: string; email: string | null; phone: string | null };
  /** `quote_sent` means the customer has the quote and has not answered yes or no. */
  stage: Stage;
  /** Quoted price in pounds, without VAT. Null while no price has been entered. */
  value: number | null;
  tags: string[];
  /** YYYY-MM-DD */
  createdOn: string;
  /** Last mail, call or meeting with the customer, in UTC, such as 2026-06-02T09:20:00Z. Changes to the deal and notes do not count as contact. */
  lastContactAt: string;
  /** Only filled in for lost deals. */
  lostReason: string | null;
}

declare const tools: {
  /** Lists deals, oldest first, 20 per page. Pass `nextCursor` as `cursor` to get the next page; it is null on the last page. `totalCount` counts all pages. */
  listDeals(input: { stage?: Stage; cursor?: string }): Promise<{ deals: Deal[]; nextCursor: string | null; totalCount: number }>;

  /**
   * Changes the given fields of one deal and returns the deal. `lostReason` is required when `stage` is set to `lost`.
   * Now and then it throws "Service busy, please try again". Nothing has been changed then, and the same call can be sent again right away.
   */
  updateDeal(input: { id: string; title?: string; stage?: Stage; value?: number | null; tags?: string[]; lostReason?: string }): Promise<Deal>;

  /**
   * Adds a note to a deal. Every call that succeeds adds a new note.
   * Now and then it throws "Service busy, please try again". No note has been added then, and the same call can be sent again right away.
   */
  addNote(input: { dealId: string; text: string }): Promise<{ id: string; dealId: string; text: string }>;
};
