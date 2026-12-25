interface Customer {
  id: string;
  /** The person to talk to. */
  contactName: string;
  /** Null for private customers. */
  company: string | null;
  town: string;
  phone: string | null;
  email: string | null;
  /** Year of the first order. */
  customerSince: number;
  notes: string | null;
}

interface Order {
  id: string;
  customerId: string;
  /** YYYY-MM-DD */
  orderedOn: string;
  /** YYYY-MM-DD. Null if not delivered yet. */
  deliveredOn: string | null;
  status: "in_workshop" | "delivered" | "cancelled";
  /** Descriptions begin with the piece and the wood, such as "Table, oak, 180 x 90 cm". Prices are per piece in euros, with VAT. */
  items: { description: string; quantity: number; price: number }[];
  total: number;
}

declare const tools: {
  /** Finds customers by any part of their name, company, town or notes. Upper and lower case do not matter. */
  searchCustomers(input: { query: string }): Promise<{ customers: Customer[] }>;

  /** Lists orders, newest first. `from` and `to` are order dates (YYYY-MM-DD), both included. */
  listOrders(input: { customerId?: string; from?: string; to?: string }): Promise<{ orders: Order[] }>;
};
