interface Trip {
  id: string;
  name: string;
  resort: string;
  startDate: string;
  endDate: string;
  status: "planning" | "booking_open" | "full" | "finished";
  places: number;
}

interface Participant {
  id: string;
  firstName: string;
  lastName: string;
  email: string | null;
  phone: string;
  /** "confirmed" has a place, "waiting_list" has none yet and pays nothing, "cancelled" has withdrawn. */
  status: "confirmed" | "waiting_list" | "cancelled";
  room: "single" | "double" | "quad";
  skiHire: boolean;
  /** Full price of the trip for this person in pounds, with room and ski hire. */
  price: number;
  /** Day of the last payment reminder, for example "2026-12-18". Null if there was none. */
  lastReminderOn: string | null;
}

interface Payment {
  id: string;
  participantId: string;
  /** Pounds. Negative for money paid back to the participant. */
  amount: number;
  /** "received" is in the club account, "pending" has been announced but is not there yet, "failed" bounced. */
  status: "received" | "pending" | "failed";
  method: "bank_transfer" | "card" | "cheque";
  date: string;
  note: string | null;
}

declare const tools: {
  /** Lists the club trips of the current season. */
  listTrips(input: {}): Promise<{ trips: Trip[] }>;

  /** Lists everybody who has signed up for a trip, 15 per page. */
  listParticipants(input: { tripId: string; page?: number }): Promise<{ participants: Participant[]; nextPage: number | null }>;

  /** Lists the payments for a trip, oldest first, 25 per page. One person can have several payments. */
  listPayments(input: { tripId: string; page?: number }): Promise<{ payments: Payment[]; nextPage: number | null }>;

  /** Sends an email from the club address. When the mail server is busy the call fails with an error; that message has then not been sent and can be sent again. */
  sendEmail(input: { to: string; subject: string; body: string }): Promise<{ messageId: string }>;
};
