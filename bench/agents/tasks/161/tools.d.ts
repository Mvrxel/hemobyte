interface Client {
  id: string;
  name: string;
  vatId: string | null;
  paymentTermDays: number;
}

interface Stop {
  id: string;
  clientId: string;
  /** Day of the tour, local date. */
  date: string;
  /** Position in the tour of that day, starting at 1. */
  position: number;
  address: string;
  /** "nobody_home": the driver was there but could not hand anything over. "cancelled": taken off the tour before the driver got there. */
  result: "delivered" | "nobody_home" | "refused" | "cancelled";
  /** The parcels for this address. They are always handed over, or not, together. */
  parcels: { barcode: string; weightKg: number }[];
  signedBy: string | null;
}

declare const tools: {
  /** Lists the clients you drive for. */
  listClients(input: {}): Promise<Client[]>;

  /** Lists the stops of your tours in order of date and position, 100 per page. `from` and `to` are dates, both included. Pages start at 1. */
  listStops(input: { from: string; to: string; clientId?: string; page?: number }): Promise<{ stops: Stop[]; page: number; pageCount: number }>;
};
