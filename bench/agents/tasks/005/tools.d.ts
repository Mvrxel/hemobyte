interface OrderLine {
  sku: string;
  title: string;
  quantity: number;
  /** Price of one piece in euros, VAT included. */
  unitPrice: number;
}

interface Order {
  /** Order number as the customer sees it, e.g. "4871". */
  number: string;
  /** ISO time in UTC. */
  placedAt: string;
  customerName: string;
  paymentStatus: "paid" | "pending" | "refunded";
  /** An order always leaves in one parcel, so it is either shipped or not. */
  shippingStatus: "not_shipped" | "shipped" | "cancelled";
  shippingMethod: "letter" | "parcel" | "pickup_point";
  lines: OrderLine[];
  /** What the customer wrote at checkout. */
  note: string | null;
  /** Sum of the lines in euros, without shipping. */
  itemsTotal: number;
}

interface StockItem {
  sku: string;
  title: string;
  /** Aisle letter and two-digit bay, e.g. "B-07". Null when the product has no fixed place. */
  shelf: string | null;
  /** Pieces physically in the storeroom. Pieces for orders that are not shipped yet are still included. */
  onHand: number;
  /** Reorder when `onHand` falls to this number. */
  reorderPoint: number;
}

declare const tools: {
  /** Lists orders, newest first, 10 per page. Without a filter it returns orders in every state. */
  listOrders(input: {
    paymentStatus?: Order["paymentStatus"];
    shippingStatus?: Order["shippingStatus"];
    /** Starts at 1. */
    page?: number;
  }): Promise<{ orders: Order[]; nextPage: number | null }>;

  /** Looks up stock and shelf for up to 25 SKUs at once. SKUs that do not exist are left out of the answer. */
  getStock(input: { skus: string[] }): Promise<{ items: StockItem[] }>;
};
