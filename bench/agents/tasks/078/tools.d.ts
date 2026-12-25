interface QuoteSummary {
  id: string;
  /** Quote number that the customer sees. All revisions of a quote share it. */
  quoteNumber: string;
  revision: number;
  customerName: string;
  /** `superseded` means that a newer revision has replaced this one. */
  status: "draft" | "sent" | "accepted" | "declined" | "superseded";
  /** Day on which the quote went to the customer, YYYY-MM-DD. `null` for drafts. */
  sentOn: string | null;
  validUntil: string | null;
  preparedBy: string;
}

interface QuoteLine {
  position: number;
  sku: string;
  description: string;
  category: "equipment" | "consumables" | "service" | "training" | "delivery";
  quantity: number;
  /** Price for one unit in pounds sterling, without VAT. */
  unitPrice: number;
  /** VAT rate in percent. */
  vatRate: number;
  /** True for extras that the customer may add later. They are printed on the quote but are not part of its total. */
  optional: boolean;
}

declare const tools: {
  /** Finds quotes by a part of the customer's name, newest first. All revisions are listed. */
  searchQuotes(input: { customerName: string; status?: QuoteSummary["status"] }): Promise<{ quotes: QuoteSummary[] }>;

  /** Returns one revision of a quote with all its lines. */
  getQuote(input: { id: string }): Promise<QuoteSummary & { currency: "GBP"; paymentTermsDays: number; lines: QuoteLine[] }>;
};
