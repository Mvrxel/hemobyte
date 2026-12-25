interface OrderItem {
  title: string;
  /** Colour or size the customer picked, e.g. "Moss green". Null when there is nothing to pick. */
  variant: string | null;
  quantity: number;
}

interface Order {
  orderNumber: string;
  /** ISO time in UTC. */
  placedAt: string;
  status: "processing" | "sent" | "completed" | "cancelled";
  customer: { name: string; email: string; phone: string | null };
  shippingAddress: { street: string; postalCode: string; city: string; country: string };
  items: OrderItem[];
  /** Total paid in Norwegian kroner, shipping included. */
  total: number;
  /** Null until the parcel has been handed to the carrier. */
  trackingNumber: string | null;
}

interface TrackingEvent {
  /** ISO time in UTC. */
  time: string;
  place: string;
  text: string;
}

declare const tools: {
  /**
   * Searches orders, newest first, 20 per page. `query` finds any part of the customer's name, the e-mail address
   * or the order number, and ignores upper and lower case.
   */
  searchOrders(input: {
    query?: string;
    /** First day, "YYYY-MM-DD", inclusive. */
    placedFrom?: string;
    /** Last day, "YYYY-MM-DD", inclusive. */
    placedTo?: string;
    page?: number;
  }): Promise<{ orders: Order[]; total: number; nextPage: number | null }>;

  /** Gets the carrier's current status of one parcel. Events are listed newest first. */
  trackParcel(input: { trackingNumber: string }): Promise<{
    trackingNumber: string;
    status: "registered" | "in_transit" | "ready_for_pickup" | "delivered" | "returned";
    /** Shop or post office where the parcel waits; null unless the status is "ready_for_pickup". */
    pickupPoint: { name: string; address: string; heldUntil: string } | null;
    events: TrackingEvent[];
  }>;
};
