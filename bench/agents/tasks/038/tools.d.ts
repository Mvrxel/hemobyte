interface Attendee {
  email: string;
  name: string | null;
  response: "accepted" | "tentative" | "declined" | "needsAction";
}

interface CalendarEvent {
  id: string;
  title: string;
  /** ISO date-time with offset, in the owner's time zone (Europe/London). */
  start: string;
  /** Same format as `start`. */
  end: string;
  location: string | null;
  /** Everyone who is invited, without the owner of the calendar. Empty for private entries. */
  attendees: Attendee[];
  /** Cancelled events stay in the list with the times they were planned for. */
  status: "confirmed" | "cancelled";
  /** When the event was cancelled, ISO date-time with offset. Null if it was not cancelled. */
  cancelledAt: string | null;
  /** Who cancelled it: the owner of the calendar or one of the guests. Null if it was not cancelled. */
  cancelledBy: "owner" | "guest" | null;
}

interface Client {
  id: string;
  name: string;
  /** E-mail addresses of the people at this client. An address belongs to one client only. */
  contactEmails: string[];
  /** Pounds sterling per hour, without VAT. */
  hourlyRate: number;
  billingAddress: string;
  paymentTermsDays: number;
  archived: boolean;
}

declare const tools: {
  /** Lists the events that start on one of the days from `from` to `to` (dates as YYYY-MM-DD, both included), oldest first, 20 per page. Pass `nextPageToken` of the last answer as `pageToken` to get the next page; it is null on the last page. */
  listEvents(input: { from: string; to: string; pageToken?: string }): Promise<{ events: CalendarEvent[]; nextPageToken: string | null }>;

  /** Lists all clients in the address book with their rates, archived ones too. */
  listClients(input: {}): Promise<{ clients: Client[] }>;
};
