type Coat = "black" | "black_and_white" | "grey" | "grey_tabby" | "brown_tabby" | "ginger" | "tortoiseshell" | "white" | "other";

interface Pet {
  id: string;
  name: string;
  species: "cat" | "dog" | "rabbit";
  sex: "female" | "male";
  neutered: boolean;
  coat: Coat;
  /** Things to recognise the animal by. */
  markings: string | null;
  bornOn: string | null;
  /** 15 digits. Null if the animal has no chip. */
  chipNumber: string | null;
  homePostalCode: string;
}

interface FoundReportSummary {
  id: string;
  species: "cat" | "dog" | "rabbit" | "other";
  /** The day the animal was found, such as "2026-03-16". */
  foundOn: string;
  /** Street, park or neighbourhood where it was found. */
  foundAt: string;
  /** Straight-line distance from the postal code of the search. */
  distanceKm: number;
  /** "open": the owner is still being looked for. "reunited": the animal is back with its owner. */
  status: "open" | "reunited";
}

interface FoundReport extends Omit<FoundReportSummary, "distanceKm"> {
  coat: Coat;
  sex: "female" | "male" | "unknown";
  /** 15 digits. Null if no chip was found or nobody has checked for one yet. */
  chipNumber: string | null;
  description: string;
  contact: { name: string; phone: string; email: string | null };
  photoUrls: string[];
}

declare const tools: {
  /** Lists the pets in the user's own account. */
  listMyPets(input: {}): Promise<{ pets: Pet[] }>;

  /**
   * Searches the reports of found animals from shelters, vets and private people around a postal code, latest first, 10 per page.
   * `foundSince` is a day, inclusive.
   */
  searchFoundReports(input: { postalCode: string; radiusKm: 5 | 10 | 25 | 50; species?: FoundReportSummary["species"]; foundSince?: string; page?: number }): Promise<{ reports: FoundReportSummary[]; nextPage: number | null }>;

  /** Gets one report with description, chip number and contact. Throws if the id does not exist. */
  getFoundReport(input: { reportId: string }): Promise<FoundReport>;
};
