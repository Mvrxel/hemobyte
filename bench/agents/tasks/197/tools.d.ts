interface Ticket {
  id: number;
  subject: string;
  status: "open" | "pending" | "solved";
  requester: { id: string; name: string; email: string };
  /** The agent who works on the ticket and signs the replies. */
  assignee: { id: string; name: string };
  /** Number of the licence application that the ticket is about, or null when the customer gave none. */
  applicationNumber: string | null;
  createdAt: string;
  messages: { author: "customer" | "agent"; sentAt: string; text: string }[];
}

interface Macro {
  id: string;
  name: string;
  /**
   * Text with line breaks; paragraphs are separated by an empty line. A complete reply ends with a paragraph that starts with "Kind regards".
   * Placeholders that can occur: {{title}}, {{last_name}}, {{application_number}}, {{received_on}} (day we got the application),
   * {{delay_reason}}, {{expected_on}} (new date on which we expect to post the licence) and {{agent_name}} (assignee of the ticket).
   */
  body: string;
  updatedOn: string;
}

interface Application {
  number: string;
  kind: "first_licence" | "renewal" | "replacement" | "exchange";
  applicant: { title: string; firstName: string; lastName: string; dateOfBirth: string };
  receivedOn: string;
  stage: "checking" | "in_production" | "posted" | "rejected";
  /** Date we first promised for posting the licence. */
  promisedOn: string;
  /** Set when the licence will be late. `reason` is worded so that it fits after "The reason is". */
  delay: { reason: string; newExpectedOn: string; recordedOn: string } | null;
}

declare const tools: {
  /** Returns a ticket with all its messages, oldest first. Throws if the ticket does not exist. */
  getTicket(input: { ticketId: number }): Promise<Ticket>;

  /** Finds macros (ready-made texts) whose name contains the given words. */
  searchMacros(input: { name: string }): Promise<{ macros: Macro[] }>;

  /** Returns a licence application by its number. Throws if the number is unknown. */
  getApplication(input: { applicationNumber: string }): Promise<Application>;

  /** Emails a reply to the person who opened the ticket, exactly as given in `body`, and sets the ticket to `newStatus`. This cannot be undone. */
  sendReply(input: { ticketId: number; body: string; newStatus: Ticket["status"] }): Promise<{ messageId: string; ticketId: number; status: Ticket["status"] }>;
};
