interface Parcel {
  trackingNumber: string;
  recipientName: string;
  company: string | null;
  street: string;
  city: string;
  /** UK postcode with a space, for example "EH12 9DN". */
  postcode: string;
  weightKg: number;
  service: "next_day" | "standard" | "before_noon";
  /** When the parcel was scanned in at the depot, UTC. */
  arrivedAt: string;
  /** Delivery route from this depot, null if none has been assigned yet. */
  routeCode: string | null;
  /** Shelf or cage in the depot, null if it has not been put away. */
  location: string | null;
}

declare const tools: {
  /**
   * Lists the parcels that are in a depot right now, in the order they were scanned in, 100 per page. `page` starts at 1.
   * Depots: "NWB" is Newbridge, "EKB" is East Kilbride, "DND" is Dundee.
   */
  listDepotParcels(input: { depot: "NWB" | "EKB" | "DND"; page?: number }): Promise<{ parcels: Parcel[]; total: number; nextPage: number | null }>;
};
