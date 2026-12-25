interface FamilyEvent {
  id: string;
  title: string;
  /** The child it is about, or null for things that concern the whole family or the adults. */
  child: "Mia" | "Theo" | null;
  category: "sport" | "music" | "school" | "health" | "family";
  /** Local time in Europe/Berlin with offset, for example 2026-09-08T17:00:00+02:00. */
  start: string;
  end: string;
  place: string | null;
  /** First name of the family member who drives the child there. Null if nobody from the family drives: the child walks, cycles or goes with another family. */
  driverThere: string | null;
  /** First name of the family member who drives the child home, or null as above. */
  driverBack: string | null;
  /** True if the event was called off. The drivers that were planned stay in the entry. */
  cancelled: boolean;
  addedBy: string;
}

declare const tools: {
  /** Lists the entries of the shared family calendar that start on one of the days from `from` to `to`, oldest first. Both are dates (YYYY-MM-DD) and both are included. Future entries already have the drivers that are planned for them. */
  listEvents(input: { from: string; to: string }): Promise<{ events: FamilyEvent[] }>;
};
