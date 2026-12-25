interface Holiday {
  /** YYYY-MM-DD */
  date: string;
  name: string;
  /** "bank_holiday": banks and most offices are closed. "observance": a day with a name on which everybody works as usual. */
  kind: "bank_holiday" | "observance";
  /** Codes of the parts of the country where it applies, such as "GB-ENG", "GB-WLS", "GB-SCT", "GB-NIR". null means the whole country. */
  regions: string[] | null;
  /** true if the holiday itself falls on a weekend and this is the day off given instead. */
  substitute: boolean;
}

declare const tools: {
  /** Lists the public holidays and other named days of a country in one year, in date order. Covers 2026 and 2027. */
  listHolidays(input: { country: "GB" | "IE"; year: number }): Promise<{ country: string; year: number; holidays: Holiday[] }>;
};
