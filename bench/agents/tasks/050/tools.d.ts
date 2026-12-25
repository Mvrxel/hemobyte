interface Order {
  /** For example "MV-604112". */
  orderNumber: string;
  /** Local time in Norway with offset, for example "2026-04-07T09:14:00+02:00". */
  orderedAt: string;
  orderedBy: string;
  department: string;
  status: "open" | "delivered" | "cancelled";
  /** Local time in Norway with offset. `null` as long as nothing has been delivered. */
  deliveredAt: string | null;
  itemCount: number;
  /** Norwegian kroner, without VAT. */
  totalNok: number;
  trackingNumber: string | null;
}

interface PublicHoliday {
  /** For example "2026-05-01". */
  date: string;
  name: string;
  localName: string;
}

declare const tools: {
  /**
   * Lists the orders that our hospital has placed in the Medivare web shop, newest first, 20 per page.
   * `orderedFrom` and `orderedTo` are dates such as "2026-04-01", both inclusive.
   */
  listOrders(input: {
    orderedFrom?: string;
    orderedTo?: string;
    status?: Order["status"];
    page?: number;
  }): Promise<{ orders: Order[]; page: number; pageCount: number }>;

  /** Lists the public holidays of a country in one year, in order of date. Only 2026 is available. Saturdays and Sundays are listed only if they are a public holiday. */
  listPublicHolidays(input: { countryCode: "NO" | "SE" | "DK"; year: number }): Promise<PublicHoliday[]>;
};
