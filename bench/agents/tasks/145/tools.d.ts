interface HotelStay {
  id: string;
  traveller: { id: string; name: string; department: string };
  hotel: {
    id: string;
    name: string;
    city: string;
    /** Number of the ministry's rate agreement with this hotel. Null if there is none. */
    agreementId: string | null;
  };
  /** Dates, YYYY-MM-DD. */
  checkIn: string;
  checkOut: string;
  nights: number;
  /** Price per night in euros, including city tax. */
  ratePerNight: number;
  breakfastIncluded: boolean;
  /** Only "completed" stays took place. */
  status: "completed" | "cancelled" | "no_show";
}

declare const tools: {
  /** Lists the hotel bookings of the ministry's staff whose check-in falls in the given range of dates (both included), in order of check-in. */
  listHotelStays(input: { checkInFrom: string; checkInTo: string; city?: string }): Promise<{ stays: HotelStay[] }>;
};
