interface CalendarEvent {
  id: string;
  title: string;
  /** ISO date-time with offset, in the owner's time zone (Australia/Brisbane, +10:00 all year). */
  start: string;
  /** Same format as `start`. */
  end: string;
  /** An address, "Phone", a link, or null. */
  location: string | null;
  /** E-mail addresses of the people who are invited, without the owner. Empty for private entries. */
  guests: string[];
  status: "confirmed" | "cancelled";
}

interface Contact {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  /** What the person does there, for example "Building manager". */
  role: string | null;
  /** The company, household or authority that the person belongs to. */
  accountId: string;
  accountName: string;
}

interface Note {
  id: string;
  accountId: string;
  /** YYYY-MM-DD */
  date: string;
  text: string;
}

interface Invoice {
  id: string;
  number: string;
  accountId: string;
  /** draft = not sent to the client yet, sent = waiting for payment, partly_paid = some of it has arrived, paid = settled, void = withdrawn. */
  status: "draft" | "sent" | "partly_paid" | "paid" | "void";
  /** Null for drafts. */
  issuedOn: string | null;
  dueOn: string | null;
  /** Australian dollars, GST included. */
  total: number;
  /** Australian dollars that have arrived so far. */
  paid: number;
}

declare const tools: {
  /** Lists the events in the owner's calendar that start on one of the days from `from` to `to` (YYYY-MM-DD in Brisbane, both included), earliest first. */
  listEvents(input: { from: string; to: string }): Promise<{ events: CalendarEvent[] }>;

  /** Looks up a person in the contacts by e-mail address, upper or lower case. `contact` is null if there is nobody with this address. */
  findContact(input: { email: string }): Promise<{ contact: Contact | null }>;

  /** Lists the notes that the owner wrote about an account, newest first. */
  listNotes(input: { accountId: string; limit?: number }): Promise<{ notes: Note[] }>;

  /** Lists all invoices of an account, oldest first. */
  listInvoices(input: { accountId: string }): Promise<{ invoices: Invoice[] }>;
};
