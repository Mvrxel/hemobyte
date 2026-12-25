interface Room {
  id: string;
  name: string;
  floor: number;
  /** Number of people the room has seats for. */
  seats: number;
  equipment: ("screen" | "video" | "whiteboard" | "phone")[];
}

interface Booking {
  id: string;
  roomId: string;
  title: string;
  organizer: { name: string; email: string };
  /** Start and end in the local time of the office in Leeds, with the UTC offset, for example "2026-04-13T09:30:00+01:00". A booking never goes past midnight. */
  start: string;
  end: string;
  /** Number of people invited, including the organizer. */
  attendees: number;
  /** confirmed: the meeting takes place or took place. cancelled: called off by the organizer. no_show: nobody checked in at the door, so the room was released. */
  status: "confirmed" | "cancelled" | "no_show";
}

declare const tools: {
  /** Lists all meeting rooms of the office. */
  listRooms(input: {}): Promise<{ rooms: Room[] }>;

  /** Lists room bookings by start time, earliest first. `from` and `to` are local dates of the office (YYYY-MM-DD), both inclusive. Without `roomId` it returns the bookings of all rooms. Two confirmed bookings of a room never overlap. */
  listBookings(input: { from: string; to: string; roomId?: string }): Promise<{ bookings: Booking[] }>;
};
