interface PublicHoliday {
  /** Calendar day, such as "2026-01-06". */
  date: string;
  name: string;
  localName: string;
  /** Codes of the states where the day is a holiday, such as "DE-BY" for Bavaria or "DE-BE" for Berlin. Null means the whole country. */
  regions: string[] | null;
}

interface TimeOff {
  id: string;
  person: { id: string; name: string; email: string };
  kind: "vacation" | "training" | "parental" | "other";
  /** First day off. */
  from: string;
  /** Last day off, included. The same as `from` for a single day. */
  to: string;
  status: "approved" | "pending" | "declined";
  note: string | null;
  requestedAt: string;
}

declare const tools: {
  /** Lists the public holidays of a country in one year, in order of date. `country` is a two-letter code such as "DE". Throws if there is no data for the country or year. */
  listPublicHolidays(input: { country: string; year: number }): Promise<{ holidays: PublicHoliday[] }>;
  /** Lists the requests for time off of everyone in the company that touch the days from `from` to `to`, both included. Only full days can be requested. Weekends inside a longer absence are not left out. */
  listTimeOff(input: { from: string; to: string; status?: TimeOff["status"] }): Promise<{ timeOff: TimeOff[] }>;
};
