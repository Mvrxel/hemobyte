interface Shipment {
  id: string;
  /** "RTM" is Rotterdam, "VNL" is Venlo, "ANR" is Antwerp. */
  warehouse: "RTM" | "VNL" | "ANR";
  customerId: string;
  /** Local day on which the shipment is planned to leave the warehouse, YYYY-MM-DD. */
  plannedDeparture: string;
  /** "loaded" means it is already on a sealed trailer, "departed" that it has left the warehouse. */
  status: "planned" | "picking" | "packed" | "loaded" | "departed" | "on_hold" | "cancelled";
  holdReason: string | null;
  colli: number;
  weightKg: number;
  destinationCity: string;
  carrier: string | null;
}

interface Customer {
  id: string;
  name: string;
  contactName: string | null;
  /** Address for messages about shipments, null if the customer has not given one. */
  email: string | null;
  phone: string;
  country: string;
}

declare const tools: {
  /** Lists shipments in order of shipment id, 25 per page. `page` starts at 1. */
  listShipments(input: { warehouse?: Shipment["warehouse"]; plannedDeparture?: string; customerId?: string; page?: number }): Promise<{ shipments: Shipment[]; total: number; nextPage: number | null }>;

  /**
   * Puts a shipment on hold and returns it. Only possible while its status is "planned", "picking" or "packed", otherwise it fails with the reason.
   * The warehouse system is sometimes busy and then fails with "Warehouse system busy, please try again". Nothing has changed in that case and the call can be repeated.
   */
  holdShipment(input: { shipmentId: string; reason: string }): Promise<Shipment>;

  /** Returns one customer record. Fails if the id is unknown. */
  getCustomer(input: { customerId: string }): Promise<Customer>;

  /** Sends a plain text email from the logistics mailbox. */
  sendEmail(input: { to: string; subject: string; body: string }): Promise<{ messageId: string }>;
};
