interface LoggedFlight {
  id: string;
  /** Day of departure, for example "2025-03-11". */
  date: string;
  airline: string;
  flightNumber: string;
  /** Airport codes. */
  from: string;
  to: string;
  /** "upcoming" has not been flown yet; "cancelled" was cancelled by the airline and never flown. */
  status: "flown" | "upcoming" | "cancelled";
  /** Minutes between planned and real arrival at the gate. Negative if the plane was early. Null for flights that were not flown. */
  arrivalDelayMinutes: number | null;
  seat: string | null;
  cabin: "economy" | "premium_economy" | "business";
  distanceKm: number;
}

declare const tools: {
  /** Returns the flights in the user's logbook with a departure day from `from` to `to`, both included, newest first. Without dates it returns the whole logbook. */
  getFlightLog(input: { from?: string; to?: string }): Promise<{ flights: LoggedFlight[] }>;
};
