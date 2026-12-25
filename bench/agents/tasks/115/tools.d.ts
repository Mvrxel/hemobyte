interface Employee {
  id: string;
  name: string;
  jobTitle: string;
  businessUnit: string;
  /** ISO country code of the passport. */
  nationality: string;
  homeOffice: string;
  email: string;
}

/** One stay in one country. Someone who moves on to another country gets a new record there, starting on the day of the move. */
interface BorderStay {
  id: string;
  /** ISO country code. */
  countryCode: string;
  country: string;
  /** Whether the country belonged to the Schengen area at the time of the stay. */
  schengen: boolean;
  /** First day in the country, YYYY-MM-DD. */
  entryDate: string;
  /** Last day in the country, YYYY-MM-DD. Null while the stay is still going on. */
  exitDate: string | null;
  reason: "business" | "private" | "transit";
  source: "passport_stamp" | "booking" | "self_reported";
}

declare const tools: {
  /** Finds employees whose name contains the query. Upper and lower case do not matter. */
  searchEmployees(input: { query: string }): Promise<{ employees: Employee[] }>;

  /** Returns every recorded stay abroad of an employee in the last two years, newest first. Fails if the employee id is unknown. */
  getTravelHistory(input: { employeeId: string }): Promise<{ employeeId: string; stays: BorderStay[] }>;
};
