interface Booking {
  id: string;
  reference: string;
  /** "option" is a reservation that the client has not confirmed yet. */
  status: "option" | "confirmed" | "cancelled";
  /** The person who made the booking. Always one of `travellerIds`. */
  leadTravellerId: string;
  /** Everybody who travels on this booking. */
  travellerIds: string[];
  destination: { countryCode: string; country: string; city: string };
  /** Day they leave home. All dates are like "2026-02-20". */
  departureDate: string;
  /** Day they enter the destination country. */
  arrivalDate: string;
  /** Day they leave the destination country. */
  returnDate: string;
  /** Total price of the booking in pounds. */
  totalPrice: number;
  balanceDueOn: string | null;
}

interface Traveller {
  id: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  /** Two-letter country code, for example "GB". */
  nationality: string;
  email: string | null;
  phone: string | null;
  /** Null if no passport details are on file. */
  passport: { number: string; issuedOn: string; expiresOn: string } | null;
  mealPreference: string | null;
}

interface EntryRules {
  countryCode: string;
  nationality: string;
  visa: "none" | "online_authorisation" | "visa_required";
  /**
   * The passport must be valid for this many calendar months, counted from the day in `countedFrom`.
   * 0 means that it must be valid on that day itself. A passport that expires on the last required day is accepted.
   */
  passportValidityMonths: number;
  /** "arrival" is the day of entering the country, "departure" the day of leaving it. */
  countedFrom: "arrival" | "departure";
  blankPages: number;
  lastChecked: string;
}

declare const tools: {
  /** Lists bookings of the agency by departure date, earliest first, 10 per page. `departFrom` and `departTo` are both included. */
  listBookings(input: { departFrom?: string; departTo?: string; status?: Booking["status"]; page?: number }): Promise<{ bookings: Booking[]; nextPage: number | null }>;

  /** Returns the client file of one traveller. */
  getTraveller(input: { travellerId: string }): Promise<Traveller>;

  /** Entry rules of a country for holders of a passport of the given nationality, both as two-letter codes. */
  getEntryRules(input: { countryCode: string; nationality: string }): Promise<EntryRules>;
};
