interface Queue { id: string; name: string; openTickets: number }

interface Ticket {
  number: number;
  subject: string;
  requesterName: string;
  requesterEmail: string;
  /** "solved" and "closed" tickets need no more work. Spam and duplicates are closed without an assignee. */
  status: "new" | "open" | "waiting_on_student" | "solved" | "closed";
  priority: "low" | "normal" | "high";
  /** Name of the staff member who took the ticket, or null while nobody has. */
  assignee: string | null;
  /** Local time in Leeds with its UTC offset, such as "2026-09-21T14:05:00+01:00". */
  createdAt: string;
  updatedAt: string;
}

declare const tools: {
  /** Lists the queues of the student enquiries desk, such as "Admissions" or "Student Finance". */
  listQueues(input: {}): Promise<{ queues: Queue[] }>;

  /** Lists all tickets of one queue from the last 30 days, newest first, optionally only those with one status. */
  listTickets(input: { queueId: string; status?: Ticket["status"] }): Promise<{ tickets: Ticket[] }>;
};
