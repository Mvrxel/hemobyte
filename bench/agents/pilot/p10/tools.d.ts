interface Trip {
  id: string;
  name: string;
  /** Region or island, for example "Azores". */
  destination: string;
  /** YYYY-MM-DD */
  departureDate: string;
  /** YYYY-MM-DD */
  returnDate: string;
  guideName: string | null;
  maxPassengers: number;
}

interface Passenger {
  /** As on the flight ticket, in capitals: last name, slash, first name or names, and mostly a title at the end (MR, MRS, MS, MISS, MSTR or DR). For example "TAYLOR/JOHN PAUL MR". */
  ticketName: string;
  /** YYYY-MM-DD */
  dateOfBirth: string;
  /** As the customer typed it, in any style, for example "07700 900001", "+44 (0)7700 900001" or "0044 7700 900001". Numbers without a country code are British. `null` if there is none. */
  phone: string | null;
  /** What the person cannot or does not want to eat, in the customer's words. `null` if nothing was entered. */
  dietaryNeeds: string | null;
}

interface Booking {
  id: string;
  tripId: string;
  status: "confirmed" | "cancelled";
  /** YYYY-MM-DD */
  bookedOn: string;
  roomType: "single" | "double" | "twin";
  /** Price of the whole booking in pounds. */
  totalPrice: number;
  /** All people in this booking. */
  passengers: Passenger[];
}

declare const tools: {
  /** Finds trips by destination and by departure date, from `departsFrom` to `departsTo`, both included (YYYY-MM-DD). Everything is optional; without input it returns all trips. */
  searchTrips(input: { destination?: string; departsFrom?: string; departsTo?: string }): Promise<Trip[]>;

  /** Lists all bookings of one trip, oldest first, also cancelled ones. Fails if the trip does not exist. */
  listBookings(input: { tripId: string }): Promise<Booking[]>;
};
