type TransportMode = "road" | "rail" | "sea" | "air";

interface Transport {
  id: string;
  /** YYYY-MM-DD */
  departedOn: string;
  mode: TransportMode;
  carrier: string;
  origin: string;
  destination: string;
  /** Gross weight of the goods on this trip, in kilograms. */
  weightKg: number;
  /** Distance travelled with the goods, in kilometres. */
  distanceKm: number;
  status: "completed" | "cancelled";
}

interface EmissionFactor {
  mode: TransportMode;
  /** Grams of CO2 equivalent for moving one tonne (1,000 kg) of goods over one kilometre. */
  gramsCo2ePerTonneKm: number;
  source: string;
}

declare const tools: {
  /** Lists outbound transports that depart from one day to another, both days included (YYYY-MM-DD), oldest first, 100 per page. `page` starts at 1. */
  listOutboundTransports(input: { from: string; to: string; mode?: TransportMode; page?: number }): Promise<{ transports: Transport[]; page: number; pageCount: number }>;

  /** Returns the emission factors that the sustainability team has approved for a reporting year. Fails if there are none for that year. */
  getEmissionFactors(input: { year: number }): Promise<EmissionFactor[]>;
};
