interface Batch {
  /** Code printed on the bottom of the packaging, e.g. "CB2510A". */
  code: string;
  product: string;
  /** "YYYY-MM-DD" */
  madeOn: string;
  /** "YYYY-MM-DD" */
  bestBefore: string;
  /** Pieces filled from this batch, all sizes together. */
  pieces: number;
}

interface Shipment {
  id: string;
  orderId: string;
  /** "YYYY-MM-DD" */
  shippedOn: string;
  carrier: "Royal Mail" | "Evri";
  /** "returned_to_sender" means that the parcel could not be delivered and came back to the shop. */
  status: "in_transit" | "delivered" | "returned_to_sender";
  /** What was packed. A product packed from two batches gives two entries. */
  items: { sku: string; title: string; batchCode: string; quantity: number }[];
}

interface Order {
  id: string;
  /** "YYYY-MM-DD" */
  placedOn: string;
  /** Null when the customer ordered as a guest. */
  customerId: string | null;
  /** Contact details typed in by a guest. Null when the customer has an account. */
  guest: { name: string; email: string; phone: string | null } | null;
  /** Total in pounds. */
  total: number;
  shipmentIds: string[];
}

interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  town: string;
  newsletter: boolean;
}

declare const tools: {
  /** Lists production batches, newest first, for all products or for those with `product` in their name. */
  listBatches(input: { product?: string }): Promise<Batch[]>;

  /** Lists parcels by shipping day, oldest first, 20 per page. Both days are "YYYY-MM-DD" and inclusive. */
  listShipments(input: { shippedFrom?: string; shippedTo?: string; page?: number }): Promise<{ shipments: Shipment[]; nextPage: number | null }>;

  /** Gets one order. */
  getOrder(input: { orderId: string }): Promise<Order>;

  /** Gets the account details of one customer. */
  getCustomer(input: { customerId: string }): Promise<Customer>;
};
