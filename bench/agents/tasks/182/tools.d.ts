interface SupportTicket {
  id: string;
  subject: string;
  from: { name: string; email: string };
  /** The customer account the sender belongs to, or null if the sender is not a customer of ours, for example somebody who wanted to book at a salon. */
  customerId: string | null;
  status: "open" | "solved";
  tags: string[];
  /** UTC. */
  createdAt: string;
}

interface Customer {
  id: string;
  businessName: string;
  contactName: string;
  email: string;
  country: string;
  /** UTC. */
  customerSince: string;
  subscription: {
    plan: "Solo" | "Team" | "Studio";
    interval: "month" | "year";
    /** What the customer pays per interval, in euro cents, after any discount. During a trial, the price that will apply afterwards. */
    priceCents: number;
    /** "past_due": a customer whose last payment has not come in yet. */
    status: "trial" | "active" | "past_due" | "cancelled";
    discountPercent: number | null;
    /** UTC, or null. */
    cancelledAt: string | null;
  };
  /** Credit that has not been used up yet, in euro cents. */
  creditBalanceCents: number;
}

interface Credit {
  id: string;
  customerId: string;
  amountCents: number;
  note: string;
  /** The customer's credit balance after this credit, in euro cents. */
  newBalanceCents: number;
}

declare const tools: {
  /** Searches the support tickets, newest first, 10 per page. The first page is 1. */
  searchTickets(input: { tag?: string; status?: SupportTicket["status"]; page?: number }): Promise<{ tickets: SupportTicket[]; totalCount: number; nextPage: number | null }>;

  /** Gets one customer account from the billing system. */
  getCustomer(input: { customerId: string }): Promise<Customer>;

  /** Adds a credit to a customer account. It is taken off the next invoice. `amountCents` is a whole number of euro cents above 0. Every call adds another credit. */
  createCredit(input: { customerId: string; amountCents: number; note: string }): Promise<Credit>;
};
