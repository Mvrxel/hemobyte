interface Place {
  id: string;
  name: string;
  type: "city" | "village" | "station" | "airport";
  region: string;
  country: string;
  lat: number;
  lon: number;
}

interface Campsite {
  id: string;
  name: string;
  town: string;
  lat: number;
  lon: number;
  /** Straight-line distance from the point you searched for, in kilometres. */
  distanceKm: number;
  /** Official rating from 1 to 5, null if the site is not rated. */
  stars: number | null;
  /** The parts of 2026 and 2027 in which the site is open: first and last night you can stay. Sites that are open all year have one period per year. */
  openPeriods: { firstNight: string; lastNight: string }[];
  /** Longest vehicle the site accepts, in metres. Null if the site has not told us. */
  maxVehicleLengthM: number | null;
  /** Electric hook-up on the pitch and what it costs per night in euros. Null if there is none. */
  electricity: { amps: number; pricePerNight: number } | null;
  /** Price per night in euros for a pitch with one vehicle and two adults, without electricity. High season is July and August, low season the rest of the year. */
  pitchPrice: { lowSeason: number; highSeason: number };
  dogsAllowed: boolean;
  motorhomeServicePoint: boolean;
  phone: string | null;
}

declare const tools: {
  /** Finds towns, stations and airports by name, best match first. */
  searchPlaces(input: { query: string }): Promise<{ places: Place[] }>;

  /** Returns all campsites within a radius of a point, nearest first. The radius can be up to 50 km. */
  findCampsites(input: { lat: number; lon: number; radiusKm: number }): Promise<{ campsites: Campsite[] }>;
};
