interface GuestParty {
  id: string;
  /** How the party is called on the guest list, for example "Susan & Graham Ellery". */
  name: string;
  /** Number of people in the party, children included. */
  people: number;
  /** How many of them are children under 12. */
  children: number;
  reply: "yes" | "no" | "pending";
  /** The flight that lands in Funchal, exactly as the guest typed it, for example "TP 1685" or "tp1685". */
  flight: string | null;
  /** Day of arrival, for example "2026-05-07". */
  arrivalDate: string | null;
  /** How they get from the airport to the hotel. Null if they have not answered. */
  transfer: "pickup" | "hire_car" | "taxi" | "not_needed" | null;
  hotel: string | null;
  dietaryNotes: string | null;
}

interface Flight {
  /** Airline code and number without a space, for example "TP1685". */
  flightNumber: string;
  date: string;
  airline: string;
  /** Airport codes. */
  origin: string;
  destination: string;
  /** Local time at the destination, for example "2026-05-07T09:55". */
  scheduledArrival: string;
  /** Latest estimate, local time at the destination. Null as long as the flight is expected on schedule, and for cancelled flights. */
  estimatedArrival: string | null;
  status: "scheduled" | "departed" | "delayed" | "landed" | "cancelled";
  terminal: string | null;
}

interface Contact { id: string; name: string; phone: string | null; email: string | null }

declare const tools: {
  /** Returns the whole guest list of the event "Golden Wedding Anne & Peter", one entry per party. */
  getGuestList(input: {}): Promise<{ event: string; parties: GuestParty[] }>;

  /** Current status of one flight on its day of arrival. The flight number must be in capitals without spaces, like "TP1685". Fails if there is no such flight on that day. */
  getFlightStatus(input: { flightNumber: string; date: string }): Promise<Flight>;

  /** Searches the address book by name or part of a name. */
  searchContacts(input: { query: string }): Promise<{ contacts: Contact[] }>;

  /** Sends a text message to the phone of a contact. Line breaks are kept. */
  sendTextMessage(input: { contactId: string; text: string }): Promise<{ messageId: string; status: "sent" }>;
};
