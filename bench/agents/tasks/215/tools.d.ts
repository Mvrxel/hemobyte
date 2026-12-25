interface ShopOrder {
  orderNumber: string;
  /** "YYYY-MM-DD" */
  orderedOn: string;
  currency: "EUR";
  lines: {
    articleNo: string;
    title: string;
    quantity: number;
    /** Price of one piece, VAT included. */
    unitPrice: number;
    /** Lines that are "unavailable" were taken off the order: they are not delivered, not charged and not in `subtotal`. */
    status: "confirmed" | "unavailable";
  }[];
  /** Sum of the confirmed lines. */
  subtotal: number;
  /** The voucher: `percent` off the subtotal, never off the shipping. `amount` is that sum in euros. */
  voucher: { code: string; percent: number; amount: number } | null;
  shipping: number;
  /** Charged to the buyer: subtotal minus voucher plus shipping. */
  total: number;
}

interface SharedList {
  id: string;
  title: string;
  owner: string;
  members: string[];
  updatedOn: string;
}

interface ListEntry {
  id: string;
  /** Member who added the entry. */
  addedBy: string;
  title: string;
  /** Article number of the shop, when the entry was added from a shop page. */
  articleNo: string | null;
  quantity: number;
  note: string | null;
}

declare const tools: {
  /** Gets one of your orders at Greenhollow Seeds. */
  getOrder(input: { orderNumber: string }): Promise<ShopOrder>;

  /** Shows the shared lists that you own or are a member of, last changed first. */
  listSharedLists(input: {}): Promise<SharedList[]>;

  /** Gets all entries of one shared list, in the order in which they were added. */
  getListEntries(input: { listId: string }): Promise<ListEntry[]>;
};
