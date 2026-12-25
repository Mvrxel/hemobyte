interface Product {
  sku: string;
  name: string;
  /** Danish kroner, including VAT. */
  price: number;
  active: boolean;
}

interface Shipment {
  id: string;
  orderId: string;
  shippedAt: string;
  /** "undeliverable" means that the parcel came back to us without reaching the customer. */
  status: "in_transit" | "delivered" | "undeliverable";
  /** One entry for each product and batch in the parcel. `batch` is `null` for products without batch numbers. */
  items: { sku: string; batch: string | null; quantity: number }[];
}

interface Order {
  id: string;
  placedAt: string;
  /** `null` if the customer ordered as a guest. */
  customerId: string | null;
  /** Only for guest orders, otherwise `null`. */
  guest: { name: string; email: string } | null;
  shippingAddress: { name: string; street: string; postalCode: string; city: string };
  /** Danish kroner, including VAT. */
  total: number;
}

interface Customer {
  id: string;
  name: string;
  /** `null` for customers who order by phone or by letter and gave no address. */
  email: string | null;
  phone: string | null;
  customerSince: string;
}

interface ProductReturn {
  id: string;
  orderId: string;
  sku: string;
  quantity: number;
  /** "announced": the customer has asked for a return label. "received": the goods are back in our warehouse. */
  status: "announced" | "received";
  reason: string | null;
  updatedAt: string;
}

declare const tools: {
  /** Finds products whose name contains the query. */
  searchProducts(input: { query: string }): Promise<Product[]>;

  /** Lists parcels that left the warehouse, oldest first, 10 per page. With `sku`, only parcels that contain this product. */
  listShipments(input: { sku?: string; page?: number }): Promise<{ shipments: Shipment[]; page: number; totalPages: number }>;

  /** Gets one order. */
  getOrder(input: { orderId: string }): Promise<Order>;

  /** Gets one customer account. */
  getCustomer(input: { customerId: string }): Promise<Customer>;

  /** Lists returns, oldest first, for one order or one product or both. */
  listReturns(input: { orderId?: string; sku?: string }): Promise<ProductReturn[]>;
};
