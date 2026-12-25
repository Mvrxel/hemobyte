interface Bay {
  id: string;
  name: string;
  /** True if trucks can be unloaded from the side here. All other bays only take rear unloading. */
  sideUnloading: boolean;
  maxVehicleLengthM: number;
  status: "in_service" | "out_of_service";
}

interface BayBooking {
  id: string;
  bayId: string;
  /** Local time at the warehouse, YYYY-MM-DDTHH:mm, always on the quarter hour. */
  start: string;
  /** Local time at the warehouse, YYYY-MM-DDTHH:mm. The next booking may start at this same minute. */
  end: string;
  supplier: string;
  poNumber: string | null;
  /** Provisional bookings keep the bay reserved just like confirmed ones. Cancelled bookings leave it free. */
  status: "confirmed" | "provisional" | "cancelled";
  notes: string | null;
}

interface OpeningHours {
  weekday: "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday" | "Saturday" | "Sunday";
  /** Local time, HH:mm. Null if goods-in is closed all day. */
  opens: string | null;
  /** Local time, HH:mm. All unloading must be finished by then. */
  closes: string | null;
}

declare const tools: {
  /** Lists the loading bays of our warehouse in Mallow. */
  listBays(input: {}): Promise<Bay[]>;

  /** Returns the regular opening hours of goods-in, one entry for each weekday. */
  getOpeningHours(input: {}): Promise<OpeningHours[]>;

  /** Lists bay bookings that start from one day to another, both days included (YYYY-MM-DD), in order of start time. */
  listBayBookings(input: { from: string; to: string; bayId?: string }): Promise<BayBooking[]>;

  /**
   * Books a bay. `start` and `end` are local times at the warehouse (YYYY-MM-DDTHH:mm) on the quarter hour.
   * Fails if the bay does not exist, is out of service or is already reserved for part of that time. Returns the confirmed booking.
   */
  bookBay(input: { bayId: string; start: string; end: string; supplier: string; poNumber?: string; notes?: string }): Promise<BayBooking>;
};
