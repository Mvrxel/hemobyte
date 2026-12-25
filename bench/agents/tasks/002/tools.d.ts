interface Ticket {
  id: string;
  subject: string;
  /** "open" until somebody marks the ticket as solved. */
  status: "open" | "solved";
  /** The sender. The address is kept the way the sender's mail program writes it, so capitals can differ from the shop's records. */
  requester: { name: string; email: string };
  channel: "email" | "contact_form" | "chat";
  /** UTC. */
  createdAt: string;
  /** UTC. */
  updatedAt: string;
  tags: string[];
}

interface OrderLine {
  sku: string;
  title: string;
  quantity: number;
  /** How many of `quantity` have already been sent. */
  fulfilledQuantity: number;
  /** Euros for one piece. */
  unitPrice: number;
}

interface Order {
  /** With the leading "#", as customers see it. */
  number: string;
  /** UTC. */
  placedAt: string;
  customer: { name: string; email: string };
  financialStatus: "paid" | "pending" | "refunded";
  /** "unfulfilled": nothing sent. "partial": some pieces sent. "fulfilled": everything sent. A cancelled order keeps the value it had. */
  fulfillmentStatus: "unfulfilled" | "partial" | "fulfilled";
  /** UTC, or null if the order was not cancelled. */
  cancelledAt: string | null;
  lines: OrderLine[];
  shippingMethod: string;
  /** What the customer typed into the note field at the checkout. */
  note: string | null;
  /** Euros, with shipping. */
  total: number;
}

declare const tools: {
  /** Lists helpdesk tickets, newest first, 10 per page. The first page is 1. */
  listTickets(input: { status?: Ticket["status"]; page?: number }): Promise<{ tickets: Ticket[]; nextPage: number | null }>;

  /** Lists orders of the web shop, newest first, 10 at a time. Pass `nextCursor` as `cursor` to get the following ones. */
  listOrders(input: { fulfillmentStatus?: Order["fulfillmentStatus"]; cursor?: string }): Promise<{ orders: Order[]; nextCursor: string | null }>;
};
