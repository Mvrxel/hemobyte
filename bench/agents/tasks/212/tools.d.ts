/** All times are in UTC. */

interface Review {
  id: string;
  /** Whole stars from 1 (worst) to 5 (best). */
  stars: 1 | 2 | 3 | 4 | 5;
  title: string;
  text: string;
  /** The name that is shown with the review. Customers choose it freely. */
  displayName: string;
  product: string;
  /** The order that the review belongs to. Null if the review was not written through the link in our order mail. */
  orderNumber: string | null;
  postedAt: string;
  /** Our public answer below the review, or null. */
  publicReply: string | null;
}

interface Order {
  orderNumber: string;
  placedAt: string;
  shippedAt: string | null;
  customer: { id: string; name: string; email: string; country: string };
  items: { product: string; quantity: number; price: number }[];
  /** Euros, with shipping. */
  total: number;
}

interface Ticket {
  id: string;
  subject: string;
  requesterEmail: string;
  status: "new" | "open" | "solved";
  assignee: string | null;
  createdAt: string;
  /** When one of us first answered, or null if nobody has answered yet. */
  firstReplyAt: string | null;
  solvedAt: string | null;
}

declare const tools: {
  /** Lists product reviews that were posted from the day `from` to the day `to`, both included ("YYYY-MM-DD"). Newest first, 20 per page, the first page is 1. */
  listReviews(input: { from?: string; to?: string; page?: number }): Promise<{ reviews: Review[]; totalCount: number; totalPages: number }>;

  /** Gets one order from the shop. Throws an error if there is no order with this number. */
  getOrder(input: { orderNumber: string }): Promise<Order>;

  /** Lists all tickets that were sent from one email address, newest first. The list is empty if the address never wrote to us. */
  listTicketsByRequester(input: { email: string }): Promise<{ tickets: Ticket[] }>;
};
