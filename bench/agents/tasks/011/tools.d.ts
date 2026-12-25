interface Address {
  name: string;
  /** Second address line, for example a company, or the customer number for a parcel box. */
  extra: string | null;
  /** Street and house number. */
  street: string;
  postcode: string;
  city: string;
  /** Two-letter country code. */
  country: string;
}

interface Order {
  id: string;
  /** Time of the order, UTC. */
  placedAt: string;
  email: string;
  /** "pending": no money received yet. "refunded": the money went back to the customer. */
  payment: "pending" | "paid" | "refunded";
  /** "open": not packed yet. "packed": in a closed parcel, waiting for the carrier. "shipped": handed over. */
  fulfilment: "open" | "packed" | "shipped" | "cancelled";
  items: { sku: string; title: string; quantity: number }[];
  /** Order total in euro cents, VAT included. */
  totalCents: number;
  /** Weight of the closed parcel in grams, packaging included. `null` until the order is packed. */
  parcelWeightGrams: number | null;
  shippingAddress: Address;
  trackingNumber: string | null;
  note: string | null;
}

interface Label {
  labelId: string;
  orderId: string;
  size: "S" | "M" | "L";
  trackingNumber: string;
  priceCents: number;
  pdfUrl: string;
}

declare const tools: {
  /** Lists the orders of the shop, newest first, 20 per page. Pages start at 1; `nextPage` is `null` on the last page. The filters can be combined. */
  listOrders(input: { payment?: Order["payment"]; fulfilment?: Order["fulfilment"]; page?: number }): Promise<{ orders: Order[]; total: number; nextPage: number | null }>;

  /**
   * Buys a shipping label from the carrier PaketNord. Every successful call buys a new label. Maximum weight: S 2000 g, M 5000 g, L 10000 g.
   * Error messages start with a code: "503" means the carrier is busy for a moment, no label was bought and the same call can be sent again; "422" means the carrier refuses the address, with the reason; "400" means the parcel is too heavy for the size.
   */
  createLabel(input: { orderId: string; size: Label["size"]; weightGrams: number; address: Address }): Promise<Label>;

  /** Marks a packed order as shipped, stores the tracking number and sends the customer the shipping mail. Fails if the order is not in the state "packed". */
  markShipped(input: { orderId: string; carrier: string; trackingNumber: string }): Promise<Order>;
};
