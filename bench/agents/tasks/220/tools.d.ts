interface ClubTour {
  id: string;
  title: string;
  startDate: string;
  endDate: string;
  leader: string;
  registered: number;
  maxParticipants: number;
}

interface Stage {
  day: number;
  /** Day of the walk, for example "2026-07-04". */
  date: string;
  from: string;
  to: string;
  /** Where the group sleeps after this stage. Null on the last day, when everybody goes home. */
  overnightHutId: string | null;
  distanceKm: number;
  ascentM: number;
}

interface HutReservation {
  id: string;
  tourId: string;
  hutId: string;
  /** The evening on which the group arrives. Every reservation is for one night. */
  night: string;
  beds: number;
  kind: "dormitory" | "room";
  /** "requested" is waiting for an answer from the hut, "declined" was refused by the hut, "cancelled" was called off by us or the hut. */
  status: "requested" | "confirmed" | "declined" | "cancelled";
  depositPaid: boolean;
  remark: string | null;
}

interface Hut {
  id: string;
  name: string;
  altitudeM: number;
  warden: string | null;
  phone: string;
  email: string | null;
  /** First and last night of this year's season. */
  openFrom: string;
  openTo: string;
  takesCards: boolean;
}

declare const tools: {
  /** Lists the tours of the club in a calendar year. */
  listTours(input: { year: number }): Promise<{ tours: ClubTour[] }>;

  /** Returns the day-by-day plan of a tour. */
  getTourPlan(input: { tourId: string }): Promise<{ tourId: string; stages: Stage[] }>;

  /** Lists the club's hut reservations for nights from `from` to `to`, both included, for all tours. There can be several reservations for the same night. */
  listHutReservations(input: { from: string; to: string }): Promise<{ reservations: HutReservation[] }>;

  /** Returns address book details of a hut or guesthouse. */
  getHut(input: { hutId: string }): Promise<Hut>;
};
