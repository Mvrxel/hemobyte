interface FlightSegment {
  type: "flight";
  airline: string;
  flightNumber: string;
  /** IATA airport code. */
  from: string;
  /** IATA airport code. */
  to: string;
  /** Local time at the departure airport with its UTC offset, e.g. "2026-02-16T07:10:00+01:00". */
  departsAt: string;
  /** Local time at the arrival airport with its UTC offset. */
  arrivesAt: string;
  cabin: "economy" | "premium" | "business";
  bookingReference: string;
}

interface RailSegment {
  type: "rail";
  operator: string;
  trainNumber: string;
  fromStation: string;
  toStation: string;
  /** Local time with UTC offset. */
  departsAt: string;
  /** Local time with UTC offset. */
  arrivesAt: string;
}

interface HotelSegment {
  type: "hotel";
  name: string;
  city: string;
  /** Date, YYYY-MM-DD. */
  checkIn: string;
  /** Date, YYYY-MM-DD. */
  checkOut: string;
  confirmationNumber: string | null;
}

interface Trip {
  id: string;
  travellerId: string;
  purpose: string | null;
  /** A cancelled trip keeps its segments, but none of them will be travelled. */
  status: "booked" | "cancelled";
  /** Date, YYYY-MM-DD. */
  startDate: string;
  /** Date, YYYY-MM-DD. */
  endDate: string;
  segments: (FlightSegment | RailSegment | HotelSegment)[];
}

interface Traveller {
  id: string;
  fullName: string;
  email: string;
  /** International format. Null if the traveller has not entered one. */
  mobile: string | null;
  department: string;
  office: string;
  emergencyContact: { name: string; phone: string } | null;
}

declare const tools: {
  /** Lists all company trips that overlap the given range of dates (both included), ordered by start date, with their flights, trains and hotels. */
  listTrips(input: { from: string; to: string }): Promise<{ trips: Trip[] }>;

  /** Returns the profile of one traveller. Fails if the id is unknown. */
  getTraveller(input: { travellerId: string }): Promise<Traveller>;
};
