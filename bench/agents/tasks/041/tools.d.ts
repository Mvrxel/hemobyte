interface Parcel {
  trackingNumber: string;
  /** The sender's own order number, if one was entered. */
  reference: string | null;
  recipient: string;
  postcode: string;
  service: "express" | "standard";
  /** Day the parcel was handed in at the counter (UK date). `null` if the label was never used. */
  postedOn: string | null;
  /** "created": label bought, parcel not handed in. "in_transit": handed in, not delivered yet. */
  status: "created" | "in_transit" | "delivered" | "cancelled";
  /** Time of delivery, UTC. `null` until the parcel is delivered. */
  deliveredAt: string | null;
  weightGrams: number;
  pricePence: number;
}

declare const tools: {
  /**
   * Lists the parcels of your Swiftway account, last posted first, 25 at a time. `postedFrom` and `postedTo` are dates and include that day; parcels that were never posted are left out when one of them is set.
   * Pass `nextCursor` as `cursor` to get the next ones; it is `null` at the end.
   */
  listParcels(input: { postedFrom?: string; postedTo?: string; service?: Parcel["service"]; cursor?: string }): Promise<{ parcels: Parcel[]; nextCursor: string | null }>;

  /** Bank holidays of one year for a part of the UK, in order of date. */
  getBankHolidays(input: { year: number; division: "england-and-wales" | "scotland" | "northern-ireland" }): Promise<{ date: string; title: string }[]>;
};
