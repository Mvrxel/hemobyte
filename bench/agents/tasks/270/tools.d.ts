interface HallBooking {
  id: string;
  room: "main_hall" | "committee_room" | "kitchen";
  /** What the booking is for. */
  title: string;
  bookedBy: string;
  /** Local time at the hall, such as "2026-09-22T17:00". A booking always ends on the day it starts. */
  start: string;
  end: string;
  /** Cancelled bookings stay in the calendar, but the room is free again. */
  status: "confirmed" | "cancelled";
}

interface SchoolHoliday {
  name: string;
  /** First and last day without school, such as "2026-10-26". A single day off has the same first and last day. */
  firstDay: string;
  lastDay: string;
}

declare const tools: {
  /** Gets the calendar of St Aidan's parish hall for one month, in order of start time. Weekly bookings are listed one by one. `month` is written like "2026-09". */
  getHallCalendar(input: { month: string; room?: HallBooking["room"] }): Promise<{ bookings: HallBooking[] }>;

  /** Gets the holidays and other days off of the local schools for one school year, which runs from September to August and is written like "2026/27". */
  getSchoolHolidays(input: { schoolYear: string }): Promise<{ holidays: SchoolHoliday[] }>;
};
