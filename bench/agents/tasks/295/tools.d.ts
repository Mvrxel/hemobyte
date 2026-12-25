interface Reservation {
  /** Six-character record locator. */
  locator: string;
  travellerName: string;
  costCentre: string | null;
  airline: string;
  /** Airport codes in the order of travel, e.g. "YUL-YYZ-YUL". */
  routing: string;
  /** Local date of the first flight, YYYY-MM-DD. */
  firstDeparture: string;
  /** Total fare in Canadian dollars. */
  fare: number;
  /** "on_hold": seats are kept but no ticket has been issued. "expired": the hold ran out and the seats are gone. */
  status: "on_hold" | "ticketed" | "expired" | "cancelled";
  /** UTC. The airline releases the seats at this moment unless a ticket has been issued. Null if the airline has not set a limit yet. */
  ticketingDeadline: string | null;
  /** UTC. */
  createdAt: string;
}

declare const tools: {
  /** Lists the reservations the travel desk made in the last 30 days, newest first. */
  listReservations(input: {}): Promise<{ reservations: Reservation[] }>;
};
