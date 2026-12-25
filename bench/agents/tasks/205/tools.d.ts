interface Accommodation {
  roomType: "single" | "double";
  /** First night, YYYY-MM-DD. */
  checkIn: string;
  /** Day of departure, YYYY-MM-DD. The night that begins on this day is not needed. */
  checkOut: string;
  /** Registration id of the other participant in the same double room; that registration points back to this one. Null when nobody else from the conference shares the room. */
  sharesWith: string | null;
}

interface Registration {
  id: string;
  fullName: string;
  organisation: string;
  role: "participant" | "speaker" | "staff";
  status: "confirmed" | "waitlisted" | "cancelled";
  dietary: string | null;
  /** Null when the person does not need a room from us. */
  accommodation: Accommodation | null;
  registeredAt: string;
}

declare const tools: {
  /** Lists the registrations of an event in order of registration, 20 per page. Fails if the event is unknown. */
  listRegistrations(input: {
    eventId: string;
    status?: Registration["status"];
    /** Starts at 1. */
    page?: number;
  }): Promise<{ registrations: Registration[]; total: number; nextPage: number | null }>;

  /** Returns the rooms that are reserved for an event at its hotel, night by night. `date` is the day on which the night begins. */
  getRoomBlock(input: { eventId: string }): Promise<{
    eventId: string;
    hotel: string;
    /** Last day on which the numbers can still be changed. */
    releaseDate: string;
    /** Rates per room and night in euros. */
    rates: { single: number; double: number };
    nights: { date: string; singleRooms: number; doubleRooms: number }[];
  }>;
};
