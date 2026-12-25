interface CarrierVolume {
  carrierId: string;
  /** YYYY-MM, by the day the shipments left our warehouse. */
  month: string;
  service: "threshold" | "white_glove";
  shipments: number;
  /** Total freight cost in US dollars. */
  freightCost: number;
}

interface Claim {
  id: string;
  /** There is never more than one claim for a shipment. */
  shipmentId: string;
  carrierId: string;
  type: "damage" | "loss" | "delay";
  /** Day the shipment left our warehouse, YYYY-MM-DD. */
  shippedOn: string;
  /** Day the claim was opened, YYYY-MM-DD. */
  openedOn: string;
  /** In US dollars. */
  amountClaimed: number;
  /** In US dollars, null until the carrier has paid. */
  amountPaid: number | null;
  status: "open" | "accepted" | "paid" | "rejected" | "withdrawn";
  productCategory: string;
}

declare const tools: {
  /** Lists the carriers we have a contract with. */
  listCarriers(input: {}): Promise<{ id: string; name: string; contractEnds: string; accountManager: string | null }[]>;

  /** Returns the number of shipments and the freight cost for one month (YYYY-MM), one row for each carrier and service. */
  getMonthlyVolumes(input: { month: string }): Promise<CarrierVolume[]>;

  /** Lists claims against carriers in order of claim id, 40 per page. `shippedFrom` and `shippedTo` are days (YYYY-MM-DD) and both included. */
  listClaims(input: { shippedFrom?: string; shippedTo?: string; carrierId?: string; type?: Claim["type"]; page?: number }): Promise<{ claims: Claim[]; nextPage: number | null }>;
};
