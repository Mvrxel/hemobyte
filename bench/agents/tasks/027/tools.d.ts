interface Placement {
  id: string;
  site: "de" | "at" | "ch";
  /** Name shown in the booking calendar, for example "Homepage teaser left". */
  name: string;
  /** Path of the page that the placement is on. "/" is the homepage. */
  page: string;
  format: "hero" | "teaser" | "banner";
  widthPx: number;
  heightPx: number;
}

interface Booking {
  id: string;
  placementId: string;
  campaign: string;
  bookedBy: string;
  /** First day on the site, YYYY-MM-DD. */
  startDate: string;
  /** Last day on the site, YYYY-MM-DD. The placement is free again on the next day. */
  endDate: string;
  /** "option" is a reservation that is not confirmed yet. A cancelled booking no longer holds the placement. */
  status: "confirmed" | "option" | "cancelled";
  note: string | null;
}

declare const tools: {
  /** Lists the places on our websites that campaigns can book. Without `site` it returns those of all sites. */
  listPlacements(input: { site?: Placement["site"] }): Promise<{ placements: Placement[] }>;

  /** Lists all bookings of one placement, whatever their status, that have at least one day between `from` and `to`. Both are dates (YYYY-MM-DD) and both days are included. Sorted by start date. */
  listBookings(input: { placementId: string; from: string; to: string }): Promise<{ bookings: Booking[] }>;
};
