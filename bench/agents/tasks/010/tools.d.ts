interface Tour {
  id: string;
  name: string;
  /** Usual length of the tour in minutes. */
  durationMinutes: number;
  /** Regular price per guest in euros. */
  price: number;
  maxGuests: number;
  /** Archived tours are no longer offered. */
  archived: boolean;
}

interface Departure {
  id: string;
  tourId: string;
  /** Local start time in Porto, for example "2026-09-01T10:00". */
  startsAt: string;
  guide: string;
  language: "en" | "pt" | "es";
  maxGuests: number;
  /** Guests on the booking list. For a cancelled departure these are the guests who had booked before it was called off. */
  bookedGuests: number;
  /** Guests ticked off at the meeting point. Null if nobody did the check-in, and for departures that are cancelled or still to come. */
  checkedInGuests: number | null;
  /** "scheduled" is still to come, "completed" took place, "cancelled" did not take place. */
  status: "scheduled" | "completed" | "cancelled";
  cancelReason: "weather" | "too_few_guests" | null;
}

declare const tools: {
  /** Lists all tours of the account, including archived ones. */
  listTours(input: {}): Promise<{ tours: Tour[] }>;

  /** Lists departures from the day `from` to the day `to`, both included (dates like "2026-09-01"), oldest first, 40 per page. Pages start at 1. */
  listDepartures(input: { from: string; to: string; tourId?: string; page?: number }): Promise<{ departures: Departure[]; total: number; nextPage: number | null }>;
};
