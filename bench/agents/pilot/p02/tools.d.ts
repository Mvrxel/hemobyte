interface Ticket {
  id: number;
  subject: string;
  channel: "email" | "web" | "phone";
  /** "new": nobody has replied yet. "open": we have to do something. "pending": we wait for the customer. "solved": finished. */
  status: "new" | "open" | "pending" | "solved";
  priority: "low" | "normal" | "high";
  requester: { name: string; company: string };
  /** The agent who handles the ticket, null if it has not been assigned. */
  assignee: { id: string; name: string } | null;
  /** When the customer sent it, as a UTC timestamp such as "2026-01-20T16:05:00Z". */
  createdAt: string;
  /** When an agent first replied, as a UTC timestamp. Automatic confirmations do not count. Null if nobody has replied yet. */
  firstReplyAt: string | null;
}

interface BusinessHours {
  /** Time zone of the opening hours and the holidays, for example "Europe/Paris". */
  timeZone: string;
  /** Opening hours in local time, 24-hour clock. Days that are not listed are closed. */
  week: { day: "monday" | "tuesday" | "wednesday" | "thursday" | "friday" | "saturday" | "sunday"; open: string; close: string }[];
  /** Days on which the help desk is closed all day, as YYYY-MM-DD. */
  holidays: { date: string; name: string }[];
}

declare const tools: {
  /** Lists tickets by creation time, oldest first, 20 per page. `createdFrom` is inclusive and `createdTo` is exclusive. Both are UTC timestamps that end in "Z"; other formats are rejected with an error. */
  listTickets(input: { createdFrom?: string; createdTo?: string; status?: Ticket["status"]; page?: number }): Promise<{ tickets: Ticket[]; total: number; nextPage: number | null }>;

  /** Returns the working hours of the help desk and this year's holidays. */
  getBusinessHours(input: {}): Promise<BusinessHours>;
};
