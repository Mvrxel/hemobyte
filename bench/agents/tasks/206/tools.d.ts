interface Supplier {
  id: string;
  name: string;
  city: string;
  country: string;
  contractNumber: string | null;
  status: "active" | "blocked";
}

interface PurchaseOrder {
  id: string;
  supplierId: string;
  /** University unit that placed the order. */
  unit: string;
  description: string;
  /** Day the order was sent to the supplier, YYYY-MM-DD. */
  orderedOn: string;
  /** Day the complete order arrived at central stores in Galway, YYYY-MM-DD. Null if it has not arrived. */
  deliveredOn: string | null;
  /** In euros without VAT. */
  netAmount: number;
  status: "open" | "delivered" | "cancelled";
}

declare const tools: {
  /** Finds suppliers whose name contains the given text, in any mix of upper and lower case. */
  searchSuppliers(input: { name: string }): Promise<Supplier[]>;

  /** Lists purchase orders, newest first, 10 per page. `orderedFrom` and `orderedTo` are days (YYYY-MM-DD) and both included. Pass `cursor` from the previous answer to get the next page. */
  listPurchaseOrders(input: { supplierId?: string; status?: PurchaseOrder["status"]; orderedFrom?: string; orderedTo?: string; cursor?: string }): Promise<{ orders: PurchaseOrder[]; nextCursor: string | null }>;

  /** Lists the public holidays in Ireland for one year. Stores and suppliers do not work on these days, nor on Saturdays and Sundays. Fails if the calendar for that year has not been entered. */
  listPublicHolidays(input: { year: number }): Promise<{ date: string; name: string }[]>;
};
