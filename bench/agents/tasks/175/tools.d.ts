interface Flight {
  id: string;
  ticketNumber: string;
  travellerId: string;
  directorate: string;
  /** Every record is one direct flight, so a return ticket gives two records. */
  origin: { airport: string; city: string };
  destination: { airport: string; city: string };
  /** Local date of departure, YYYY-MM-DD. */
  departureDate: string;
  airline: string;
  cabin: "economy" | "business";
  /** Price paid in euros. */
  fare: number;
  /** Emissions of one seat on this flight, in kilograms of CO2 equivalent. */
  co2Kg: number;
  /** "flown", or "cancelled" when the traveller did not fly. */
  status: "flown" | "cancelled";
}

interface RailConnection {
  fromCity: string;
  toCity: string;
  /** Duration of the fastest regular connection, from city to city, in minutes. */
  fastestMinutes: number;
  changes: number;
  /** Emissions of one seat for the whole journey, in kilograms of CO2 equivalent. */
  co2Kg: number;
}

declare const tools: {
  /** Lists the agency's flights by departure date (both ends included), oldest first, 60 per page. `nextCursor` is null on the last page. */
  listFlights(input: { from: string; to: string; cursor?: string }): Promise<{ flights: Flight[]; nextCursor: string | null }>;

  /** Looks up the train connection between two cities, spelled as in the flight records. The direction does not matter. `connection` is null if the two cities cannot be reached from each other by train. */
  findRailConnection(input: { fromCity: string; toCity: string }): Promise<{ connection: RailConnection | null }>;
};
