interface Listing {
  id: string;
  title: string;
  town: string;
  sleeps: number;
  /** Price per night in euros for nights without a price of their own. */
  basePrice: number;
  cleaningFee: number;
  status: "active" | "paused";
}

interface Night {
  /** The day on which the night begins: "2026-07-03" is the night from 3 to 4 July. */
  date: string;
  /** Price of this night in euros. */
  price: number;
  /** "blocked" nights were closed by the owner and cannot be booked. */
  status: "available" | "booked" | "blocked";
  minimumStay: number;
  reservationId: string | null;
  ownerNote: string | null;
}

declare const tools: {
  /** Lists the holiday homes of the account. */
  listListings(input: {}): Promise<{ listings: Listing[] }>;

  /** Returns the calendar of one home, night by night, from `from` to `to`, both included. At most 31 nights per call. The calendar is open until 31 October 2026. */
  getCalendar(input: { listingId: string; from: string; to: string }): Promise<{ listingId: string; nights: Night[] }>;

  /** Sets a new price in euros for single nights, at most 10 nights per call. If one night is not available or a price is not valid, the call fails and nothing is changed. */
  updateNightPrices(input: { listingId: string; nights: { date: string; price: number }[] }): Promise<{ listingId: string; updated: number }>;
};
