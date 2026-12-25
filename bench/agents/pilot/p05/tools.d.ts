interface OrderItem {
  id: string;
  sku: string;
  name: string;
  /** For example "M" or "39", null for products without sizes. */
  size: string | null;
  quantity: number;
  /** Price of one piece in euros, including VAT. */
  unitPrice: number;
}

interface Order {
  orderNumber: number;
  customer: { id: string; name: string; email: string };
  status: "paid" | "shipped" | "completed" | "cancelled";
  /** UTC timestamp. */
  placedAt: string;
  items: OrderItem[];
  /** In euros. */
  shippingCost: number;
  /** Items plus shipping, in euros. */
  total: number;
}

interface Shipment {
  id: string;
  orderNumber: number;
  carrier: string;
  trackingNumber: string;
  status: "in_transit" | "delivered";
  /** The items of the order that are in this parcel. */
  itemIds: string[];
  /** As YYYY-MM-DD. */
  shippedOn: string;
  /** Day on which the customer got the parcel, as YYYY-MM-DD. Null while it is on its way. */
  deliveredOn: string | null;
}

declare const tools: {
  /** Gets one order with its items. Throws if there is no order with this number. */
  getOrder(input: { orderNumber: number }): Promise<Order>;

  /** Lists the parcels of an order, the first one sent first. An order can be sent in several parcels. The list is empty if nothing has been sent. Throws if there is no order with this number. */
  listShipments(input: { orderNumber: number }): Promise<{ shipments: Shipment[] }>;
};
