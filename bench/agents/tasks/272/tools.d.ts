interface Lot {
  lotNumber: string;
  sku: string;
  productName: string;
  /** "YYYY-MM-DD" */
  producedOn: string;
  quantityMade: number;
  quantityInStock: number;
  /** Which orders were packed with pieces from this lot. */
  shipments: { orderNumber: string; quantity: number; shippedOn: string }[];
}

interface OrderLine {
  sku: string;
  name: string;
  quantity: number;
  /** How many of `quantity` the customer has sent back. */
  returnedQuantity: number;
  /** Euros for one piece. */
  unitPrice: number;
}

interface Order {
  orderNumber: string;
  /** "YYYY-MM-DD" */
  placedOn: string;
  channel: "web" | "phone";
  /** Typed in anew with every order; there are no customer accounts. */
  customer: { firstName: string; lastName: string; email: string | null; phone: string | null; city: string };
  lines: OrderLine[];
}

interface Ticket {
  id: string;
  subject: string;
  from: { name: string; email: string };
  /** The order the ticket is about, if we know it. */
  orderNumber: string | null;
  tags: string[];
  status: "open" | "closed";
  /** UTC. */
  createdAt: string;
}

declare const tools: {
  /** Gets a production lot from the stock list. */
  getLot(input: { lotNumber: string }): Promise<Lot>;

  /** Gets the orders with the given numbers, at most 10 at a time. Throws an error if there are more or if a number does not exist. */
  getOrders(input: { orderNumbers: string[] }): Promise<{ orders: Order[] }>;

  /** Lists support tickets, newest first, 20 per page, the first page is 1. With `tag`, only the tickets that have this tag. */
  listTickets(input: { tag?: string; status?: Ticket["status"]; page?: number }): Promise<{ tickets: Ticket[]; nextPage: number | null }>;

  /**
   * Sends a plain text email from the shop's address to one person. If it throws an error, nothing was sent.
   * "Too many requests, try again" goes away with another try. "Mailbox does not exist" does not.
   */
  sendEmail(input: { to: string; subject: string; text: string }): Promise<{ messageId: string; to: string }>;
};
