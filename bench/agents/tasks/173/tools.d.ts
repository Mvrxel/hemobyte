interface Room {
  id: string;
  name: string;
  /** Street name of the office building, e.g. "Harbour Street". */
  building: string;
  level: number;
  seats: number;
  hasVideo: boolean;
}

interface Booking {
  id: string;
  roomId: string;
  subject: string;
  bookedBy: string;
  /** Local time in Sydney with offset, e.g. "2026-05-04T09:00:00+10:00". */
  start: string;
  end: string;
  status: "confirmed" | "cancelled";
  /** When somebody checked in at the panel next to the door, local time in Sydney with offset. `null` if nobody turned up. */
  checkedInAt: string | null;
}

declare const tools: {
  /** Lists the bookable meeting rooms of all office buildings. */
  listRooms(input: {}): Promise<{ rooms: Room[] }>;

  /**
   * Lists the bookings of all rooms in all buildings in order of start time, 100 per page. `from` and `to` are days
   * in Sydney (YYYY-MM-DD), both included. Pages start at 1; `nextPage` is `null` on the last page.
   */
  listBookings(input: { from: string; to: string; page?: number }): Promise<{ bookings: Booking[]; total: number; nextPage: number | null }>;
};
