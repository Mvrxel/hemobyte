interface CakeOrder {
  orderNumber: string;
  status: "confirmed" | "cancelled";
  /** Day of delivery, "YYYY-MM-DD", local time in Leeds. */
  deliveryDate: string;
  /** Two-hour window in local time, e.g. "10:00-12:00". */
  deliveryWindow: string;
  customerName: string;
  address: string;
  postcode: string;
  /** Phone number exactly as the customer typed it at checkout; null when the field was left empty. */
  phone: string | null;
  /** Free text from the remarks box at checkout; null when it was left empty. */
  remarks: string | null;
  items: { title: string; quantity: number }[];
  /** Total in pounds, delivery included. */
  total: number;
}

declare const tools: {
  /** Lists the cake orders to be delivered on one day, sorted by delivery window. Cancelled orders stay in the list. */
  listDeliveries(input: { deliveryDate: string }): Promise<CakeOrder[]>;
};
