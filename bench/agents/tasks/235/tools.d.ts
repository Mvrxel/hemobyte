interface Participant {
  personId: string;
  name: string;
  email: string;
  organisation: string;
  function: string;
  response: "confirmed" | "declined" | "no_answer";
}

interface DelegationTrip {
  id: string;
  title: string;
  /** Dates, YYYY-MM-DD, local. The end is the day of return to Munich. */
  startDate: string;
  endDate: string;
  destinations: { city: string; country: string }[];
  participants: Participant[];
}

interface TravelDocument {
  id: string;
  type: "passport" | "id_card";
  issuingCountry: string;
  /** Last four characters only. */
  numberEnding: string;
  /** Dates, YYYY-MM-DD. The document is valid up to and including `expiresOn`. */
  issuedOn: string;
  expiresOn: string;
}

declare const tools: {
  /** Returns a delegation trip with its participants. Fails if the trip is unknown. */
  getTrip(input: { tripId: string }): Promise<DelegationTrip>;

  /** Returns the travel documents a person has registered with the protocol office, also old ones that have expired. */
  listTravelDocuments(input: { personId: string }): Promise<{ documents: TravelDocument[] }>;

  /** Lists the public holidays of a German state in one year. States are given by their two-letter code, such as "BY" for Bavaria. Available for 2026 and 2027. */
  listPublicHolidays(input: { state: "BY" | "BW" | "BE" | "HH" | "NW"; year: number }): Promise<{ holidays: { date: string; name: string }[] }>;

  /** Sends an e-mail in plain text from the protocol office's mailbox. */
  sendEmail(input: { to: string; subject: string; body: string }): Promise<{ messageId: string }>;
};
