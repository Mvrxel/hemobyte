interface Purchase {
  id: string;
  shop: string;
  item: string;
  /** Price paid in pounds, without delivery. */
  price: number;
  /** Family member whose e-mail account the order confirmation came from. */
  boughtBy: string;
  /** "YYYY-MM-DD" */
  orderedOn: string;
  /** "YYYY-MM-DD"; null while the parcel has not been delivered. */
  deliveredOn: string | null;
  /** "returned" means it was sent back already. "cancelled" means the order was called off before delivery. */
  status: "in_transit" | "delivered" | "returned" | "cancelled";
}

interface ReturnPolicy {
  shop: string;
  /** Number of days to return something; null when the shop takes nothing back. */
  days: number | null;
  /** The day from which `days` is counted. Bought on 1 May with 14 days "from order" means the last day is 15 May. */
  countedFrom: "order" | "delivery";
  /**
   * Longer returns around Christmas. For orders placed from `orderedFrom` to `orderedTo` (both inclusive) the last day
   * is `returnUntil`, or the normal last day if that is later. Null when the shop has no such offer.
   */
  christmasOffer: { orderedFrom: string; orderedTo: string; returnUntil: string } | null;
  /** Who pays to send it back. */
  returnPostage: "free" | "paid_by_customer";
}

declare const tools: {
  /** Lists the family's online purchases, gathered from everyone's order e-mails, one entry per item, newest order first. */
  listPurchases(input: {
    /** Only orders placed on or after this day, "YYYY-MM-DD". */
    orderedSince?: string;
    boughtBy?: string;
  }): Promise<Purchase[]>;

  /** Gets a shop's current rules for returns, by the shop name as it appears on the purchase. */
  getReturnPolicy(input: { shop: string }): Promise<ReturnPolicy>;
};
