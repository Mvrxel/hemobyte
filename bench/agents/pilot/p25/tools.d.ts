interface GroupTour {
  id: string;
  /** Name in the catalogue, for example "Tuscany by bike". */
  name: string;
  /** Calendar date, YYYY-MM-DD. */
  departureDate: string;
  /** Calendar date, YYYY-MM-DD. */
  returnDate: string;
  airline: string | null;
  flightNumber: string | null;
  tourGuide: string | null;
  maxParticipants: number;
  status: "planned" | "confirmed" | "cancelled";
}

interface Participant {
  id: string;
  bookingNumber: string;
  /** "Mstr" is a boy and "Miss" a girl under 12. */
  title: "Mr" | "Mrs" | "Ms" | "Mstr" | "Miss";
  /** All first names as in the passport, for example "Eva Maria". */
  firstNames: string;
  /** Surname as in the passport, with prefixes such as "van der". */
  lastName: string;
  /** Calendar date, YYYY-MM-DD. */
  birthDate: string;
  roomType: "single" | "double" | "family";
  dietaryNotes: string | null;
  status: "confirmed" | "cancelled";
}

declare const tools: {
  /** Lists group tours by departure date, earliest first. `departureFrom` and `departureTo` are calendar dates (YYYY-MM-DD), both inclusive. */
  listGroupTours(input: { departureFrom?: string; departureTo?: string }): Promise<{ tours: GroupTour[] }>;

  /** Lists all participants of one group tour in the order they booked, including those who cancelled later. Fails if the tour does not exist. */
  listParticipants(input: { tourId: string }): Promise<{ tourId: string; participants: Participant[] }>;
};
