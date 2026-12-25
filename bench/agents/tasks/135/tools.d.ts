interface FamilyDocument {
  id: string;
  type: "passport" | "driving licence" | "birth certificate" | "health card" | "insurance" | "other";
  title: string;
  /** Full name of the person the document belongs to. null for documents of the whole household. */
  holder: string | null;
  /** Only the last four characters are shown. */
  numberEnding: string | null;
  issuedBy: string;
  /** Dates are YYYY-MM-DD. */
  issuedOn: string | null;
  /** Last day on which the document is valid. null if it does not expire. */
  expiresOn: string | null;
  /** Id of the newer document that took the place of this one, or null if this is the current one. */
  replacedBy: string | null;
  scanCount: number;
}

declare const tools: {
  /** Lists the documents in your family's document safe, sorted by holder. Old documents stay in the safe after they have been replaced. */
  listDocuments(input: { type?: FamilyDocument["type"]; holder?: string }): Promise<{ documents: FamilyDocument[] }>;
};
