interface Pool {
  id: string;
  name: string;
  address: string;
  lanes: number;
}

interface TicketOrder {
  id: string;
  poolId: string;
  /** Local time in Ireland, for example "2026-02-14T11:05:00". */
  orderedAt: string;
  /** The day the tickets are valid for. */
  visitDate: string;
  channel: "website" | "app";
  tickets: { type: "adult" | "child" | "senior"; quantity: number; /** Euros. */ unitPrice: number }[];
  /** Euros, the sum of all tickets in the order. */
  total: number;
  /** "cancelled" orders have been paid back in full. */
  status: "paid" | "cancelled";
}

declare const tools: {
  /** Lists the city's swimming pools that sell tickets online. */
  listPools(input: {}): Promise<Pool[]>;

  /**
   * Lists the orders of the online ticket shop, oldest first, 100 per page.
   * `orderedFrom` and `orderedTo` are dates such as "2026-02-01", both inclusive.
   */
  listTicketOrders(input: {
    orderedFrom?: string;
    orderedTo?: string;
    poolId?: string;
    page?: number;
  }): Promise<{ orders: TicketOrder[]; page: number; totalPages: number; totalOrders: number }>;
};
