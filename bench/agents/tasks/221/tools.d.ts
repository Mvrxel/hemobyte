interface Resource { id: string; name: string; location: string; bookable: boolean }

interface Booking {
  id: string;
  resourceId: string;
  /** Local time in Cork with its offset from UTC, for example "2026-06-15T09:00:00+01:00". */
  start: string;
  end: string;
  /** A tentative booking keeps the time blocked until it is confirmed or cancelled. A cancelled one blocks nothing. */
  status: "confirmed" | "tentative" | "cancelled";
  bookedBy: string;
  purpose: string | null;
}

interface Shift {
  person: string;
  role: string;
  /** Day of the shift. */
  date: string;
  /** Local time in Cork, 24-hour clock, for example "07:00". */
  from: string;
  to: string;
}

declare const tools: {
  /** Lists what the tenants of the Marina Yard estate can book. */
  listResources(input: {}): Promise<Resource[]>;

  /** Lists the bookings of one resource from one day to another, both included, in order of start. */
  listBookings(input: { resourceId: string; from: string; to: string }): Promise<Booking[]>;

  /** Returns the shifts of the yard staff from one day to another, both included. Someone who is off has no shift on that day. */
  getStaffRota(input: { from: string; to: string }): Promise<Shift[]>;
};
