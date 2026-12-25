interface Delivery {
  id: string;
  customerId: string;
  /** Day of the drop, local date. */
  date: string;
  /** Local time, 24-hour clock, for example "14:00". */
  windowStart: string;
  windowEnd: string;
  address: string;
  items: string;
  status: "scheduled" | "delivered" | "cancelled";
  /** Note for the driver. */
  note: string | null;
}

interface Customer {
  id: string;
  /** Name of the person or the business. */
  name: string;
  /** Who to ask for at a business, `null` for private customers. */
  contact: string | null;
  /** Number for text messages, like "+18025550101". */
  mobile: string | null;
  /** Any other phone number of the customer. */
  phone: string | null;
  email: string | null;
  customerSince: string;
}

declare const tools: {
  /** Lists all deliveries from one day to another, both included, by date and start of the window. */
  listDeliveries(input: { from: string; to: string }): Promise<Delivery[]>;

  /** Changes a delivery that is still scheduled. Fields that are left out stay as they are. The customer is not told about the change. */
  updateDelivery(input: { deliveryId: string; date?: string; windowStart?: string; windowEnd?: string; note?: string | null }): Promise<Delivery>;

  /** Returns one customer. */
  getCustomer(input: { customerId: string }): Promise<Customer>;

  /** Sends a text message from the farm's number. Fails if the number cannot receive texts or its owner has opted out of texts. */
  sendText(input: { to: string; body: string }): Promise<{ messageId: string; to: string; status: "sent" }>;
};
