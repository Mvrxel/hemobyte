interface Order {
  /** For example "WB-7314420". */
  orderNumber: string;
  /** Local time in Belgium with offset. */
  placedAt: string;
  customer: { name: string; email: string; phone: string | null };
  shippingAddress: { street: string; postalCode: string; city: string; country: string };
  items: { sku: string; name: string; size: string | null; quantity: number; price: number }[];
  /** Euros, including VAT and delivery. */
  total: number;
  /** "shipped" means handed over to the carrier but not delivered. */
  status: "processing" | "shipped" | "delivered" | "cancelled";
  /** `null` until the parcel has left the warehouse. */
  shipmentId: string | null;
}

interface Shipment {
  id: string;
  carrier: string;
  trackingNumber: string;
  status: "in_transit" | "at_pickup_point" | "delivered" | "returning_to_sender";
  /** Oldest first. Local time in Belgium with offset. */
  events: { at: string; place: string; description: string }[];
}

declare const tools: {
  /**
   * Finds orders whose customer name, email address or order number contains the query, in capital or small letters.
   * Newest first, 20 per page. `placedFrom` and `placedTo` are dates such as "2025-12-01", both inclusive.
   */
  searchOrders(input: {
    query: string;
    placedFrom?: string;
    placedTo?: string;
    page?: number;
  }): Promise<{ orders: Order[]; totalCount: number }>;

  /** Gets a parcel with its tracking history. */
  getShipment(input: { shipmentId: string }): Promise<Shipment>;
};
