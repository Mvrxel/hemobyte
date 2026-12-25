interface DocumentInfo {
  id: string;
  title: string;
  type: "agenda" | "minutes" | "report" | "plan" | "other";
  /** Day of the meeting the document belongs to, "YYYY-MM-DD"; null if it does not belong to a meeting. */
  meetingDate: string | null;
  author: string;
  /** UTC, e.g. "2026-02-11T09:12:00Z". */
  modifiedAt: string;
  sizeKb: number;
}

declare const tools: {
  /**
   * Searches the council's document store by title and returns the matches, last changed first.
   * A document matches if its title contains every word of `query`; upper and lower case make no difference.
   */
  searchDocuments(input: { query: string; type?: DocumentInfo["type"] }): Promise<{ documents: DocumentInfo[] }>;

  /**
   * Returns a document as plain text. Minutes are written with the council's template: every action has a line of its own,
   * "ACTION: <owner> to <what> by <day> <month>", for example "ACTION: Jane Doe to book the hall by 3 June".
   * The last part, "by <day> <month>", is left out when no date was agreed. Dates in actions are in the year of the meeting
   * unless a year is given.
   */
  getDocumentText(input: { documentId: string }): Promise<{ id: string; title: string; text: string }>;
};
