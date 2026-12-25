interface Airport {
  code: string;
  name: string;
  city: string;
  /** Name of the time zone, for example "Europe/Vienna". */
  timeZone: string;
}

interface FlightSegment {
  flightNumber: string;
  operatedBy: string;
  aircraft: string;
  from: Airport;
  to: Airport;
  /** Local time at the airport of departure, without a zone, for example "2026-02-10T09:50". */
  departsAt: string;
  /** Local time at the airport of arrival, without a zone. */
  arrivesAt: string;
  departureTerminal: string | null;
  arrivalTerminal: string | null;
  seat: string | null;
}

interface FlightBooking {
  reference: string;
  status: "confirmed" | "on_hold" | "cancelled";
  bookedOn: string;
  passengers: { title: string; firstName: string; lastName: string; ticketNumber: string; specialAssistance: string | null }[];
  /** One journey per direction, each with its flights in the order they are flown. */
  journeys: { direction: "outbound" | "return"; cabin: string; checkedBags: number; segments: FlightSegment[] }[];
  totalPaid: { amount: number; currency: string };
}

declare const tools: {
  /** Opens a flight booking by its six-character reference and the last name of a passenger. */
  getFlightBooking(input: { reference: string; lastName: string }): Promise<FlightBooking>;
};
