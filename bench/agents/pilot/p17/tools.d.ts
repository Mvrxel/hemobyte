interface Ticket {
  number: number;
  subject: string;
  customer: { name: string; email: string };
  channel: "email" | "chat" | "web_form";
  priority: "low" | "normal" | "high" | "urgent";
  /** "open": we have to do something. "pending": we wait for the customer. "solved": done. */
  status: "open" | "pending" | "solved";
  /** Name of the agent who has the ticket, or null if nobody took it yet. */
  assignee: string | null;
  /** When the ticket came in, ISO date-time in UTC. */
  createdAt: string;
  /** When an agent first replied to the customer, ISO date-time in UTC, or null if nobody has replied. */
  firstReplyAt: string | null;
}

declare const tools: {
  /** Lists support tickets, the most recently created first, 25 per page. The first page is 1. `nextPage` is null on the last page. */
  listTickets(input: {
    status?: Ticket["status"];
    priority?: Ticket["priority"];
    page?: number;
  }): Promise<{ tickets: Ticket[]; nextPage: number | null }>;
};
