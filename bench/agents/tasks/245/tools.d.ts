interface Product {
  id: string;
  name: string;
  brand: string;
  category: "sneakers" | "boots" | "sandals" | "slippers" | "rainwear";
  /** Current price in euros. */
  price: number;
  active: boolean;
}

interface Order {
  id: string;
  /** Day of the order, "YYYY-MM-DD". */
  placedOn: string;
  status: "completed" | "cancelled";
  lines: { productId: string; size: number; quantity: number }[];
  /** Total in euros. */
  total: number;
}

interface ReturnRequest {
  id: string;
  orderId: string;
  /** Day on which the customer registered the return, "YYYY-MM-DD". Customers have 30 days after delivery. */
  requestedOn: string;
  /** "withdrawn" means that the customer kept the goods after all. */
  status: "registered" | "received" | "withdrawn";
  productId: string;
  quantity: number;
  /** The reason the customer picked; null when the question was skipped. */
  reason: "too_small" | "too_large" | "uncomfortable" | "not_as_pictured" | "faulty" | "changed_mind" | null;
}

declare const tools: {
  /** Lists all products of the shop, also the ones no longer sold. */
  listProducts(input: { category?: Product["category"] }): Promise<Product[]>;

  /** Lists orders by the day they were placed, oldest first, 100 per page. Both days are inclusive. */
  listOrders(input: { placedFrom?: string; placedTo?: string; page?: number }): Promise<{ orders: Order[]; page: number; pageCount: number }>;

  /** Lists returns by the day they were registered, oldest first, 50 per page. Both days are inclusive. A return covers one product of one order. */
  listReturns(input: { requestedFrom?: string; requestedTo?: string; page?: number }): Promise<{ returns: ReturnRequest[]; page: number; pageCount: number }>;
};
