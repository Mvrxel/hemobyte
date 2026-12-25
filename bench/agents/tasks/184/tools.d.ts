interface BookingSummary {
  id: string;
  customerName: string;
  occasion: string;
  /** YYYY-MM-DD */
  eventDate: string;
  venue: string;
  guests: number;
  status: "enquiry" | "confirmed" | "done" | "cancelled";
}

interface BookingLine {
  description: string;
  group: "food" | "drink" | "staff" | "equipment";
  quantity: number;
  /** Euros for one unit, without VAT and before any discount. */
  unitPrice: number;
  /** Percent, for example 23. */
  vatRate: number;
}

interface Payment {
  id: string;
  receivedOn: string;
  /** Euros. */
  amount: number;
  method: "bank_transfer" | "card" | "cash";
  note: string | null;
}

interface Booking extends BookingSummary {
  customerEmail: string | null;
  customerPhone: string | null;
  lines: BookingLine[];
  /** Everything the customer has paid for this booking so far. */
  payments: Payment[];
  invoiceNumber: string | null;
  notes: string | null;
}

declare const tools: {
  /** Finds catering bookings by part of the customer's name and by event date, in order of event date. `from` and `to` are dates and both included. */
  findBookings(input: { customer?: string; from?: string; to?: string; status?: BookingSummary["status"] }): Promise<{ bookings: BookingSummary[] }>;
  /** Gets one booking with everything that was ordered and what has been paid. */
  getBooking(input: { bookingId: string }): Promise<Booking>;
};
