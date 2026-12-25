interface OrderItem {
  sku: string;
  /** Product name as in the shop, for example "Marlow armchair, green". */
  name: string;
  quantity: number;
  /** Price per piece in US dollars. */
  unitPrice: number;
  /** The shipment that this item travels in. Items of one order can travel in different shipments. `null` until the item is packed, or if the order was cancelled. */
  shipmentId: string | null;
}

interface Order {
  id: string;
  customerName: string;
  phone: string | null;
  shippingAddress: { street: string; city: string; state: string; zip: string };
  /** UTC */
  placedAt: string;
  status: "processing" | "shipped" | "completed" | "cancelled";
  items: OrderItem[];
}

interface TrackingEvent {
  /** UTC */
  time: string;
  /** City and state, for example "Denver, CO". */
  location: string;
  description: string;
}

interface Shipment {
  id: string;
  carrier: string;
  trackingNumber: string;
  status: "label_created" | "in_transit" | "delayed" | "out_for_delivery" | "delivered";
  weightLb: number;
  /** Delivery date that the customer was given with the order, YYYY-MM-DD. */
  promisedDate: string;
  /** Delivery date that the carrier expects now, YYYY-MM-DD. For a delivered shipment, the day it was delivered. */
  estimatedDate: string;
  /** Scans by the carrier, newest first. Empty until the carrier has picked it up. */
  events: TrackingEvent[];
}

declare const tools: {
  /** Finds orders by order number or by customer name, newest first. The name can be a part of the full name, and capitals do not matter. Give at least one of the two. */
  searchOrders(input: { orderId?: string; customerName?: string }): Promise<Order[]>;

  /** Returns one shipment with its tracking history. Fails if the id does not exist. */
  getShipment(input: { shipmentId: string }): Promise<Shipment>;
};
