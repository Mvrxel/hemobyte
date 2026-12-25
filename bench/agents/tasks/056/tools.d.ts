interface ParcelEntry {
  id: string;
  /** When the goods-in desk at the Civic Centre booked the parcel in, local time, YYYY-MM-DDTHH:mm. */
  receivedAt: string;
  carrier: string;
  trackingNumber: string;
  /** Council department named on the label, null if the label names none. */
  department: string | null;
  sender: string | null;
  weightKg: number;
  /** Local time, YYYY-MM-DDTHH:mm. Null while the parcel is still at the desk. */
  collectedAt: string | null;
}

declare const tools: {
  /** Lists the parcels booked in at the goods-in desk from one day to another, both days included (YYYY-MM-DD), oldest first. */
  listReceivedParcels(input: { from: string; to: string }): Promise<ParcelEntry[]>;
};
