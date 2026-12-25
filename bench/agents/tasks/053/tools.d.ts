interface CateringLine {
  description: string;
  unit: "piece" | "person" | "pot" | "bottle" | "hour";
  quantityOrdered: number;
  /** What the canteen charges after the event: extra items added, returned bottles taken off. `null` until delivery. */
  quantityBilled: number | null;
  /** Price per unit in euros, without VAT. */
  unitPriceNet: number;
  /** VAT rate in percent, e.g. 7 or 19. */
  vatRate: number;
}

interface CateringOrder {
  id: string;
  /** Title of the meeting in the calendar. A meeting can have several orders. */
  eventTitle: string;
  /** Day of delivery, YYYY-MM-DD. */
  deliveryDate: string;
  /** Local time of delivery, HH:MM. */
  deliveryTime: string;
  room: string;
  costCenter: string;
  orderedBy: string;
  /** Cancelled orders are not charged. */
  status: "ordered" | "delivered" | "cancelled";
  note: string | null;
  lines: CateringLine[];
}

declare const tools: {
  /**
   * Lists the canteen's catering orders by day and time of delivery. `from` and `to` are days (YYYY-MM-DD), both
   * included. `eventTitle` finds orders whose meeting title contains the text, in any case.
   */
  listCateringOrders(input: { from: string; to: string; eventTitle?: string }): Promise<{ orders: CateringOrder[] }>;
};
