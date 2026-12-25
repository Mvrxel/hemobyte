interface DocumentInfo {
  id: string;
  /** For example "Minutes - Toy Safety Expert Group, 4 February 2026". */
  title: string;
  folder: string;
  owner: string;
  /** Number of the newest version. Versions count up from 1. */
  currentVersion: number;
  /** UTC */
  updatedAt: string;
}

interface DocumentText {
  documentId: string;
  version: number;
  savedBy: string;
  /** UTC */
  savedAt: string;
  /**
   * The document as plain text. Agendas follow the office template: one item per line, start and end time, title,
   * and the speaker in brackets at the end of the line, e.g. `10:00–10:30 Report from the chair (Ana Silva)`. Breaks and
   * some other items have no speaker. Lines that do not start with a time are headings and notes. People type the
   * lines by hand, so the dash between the times can also be a hyphen, and there can be extra spaces.
   */
  text: string;
}

declare const tools: {
  /** Finds documents whose title contains all the given words, in any case, most recently changed first. */
  searchDocuments(input: { query: string }): Promise<{ documents: DocumentInfo[] }>;

  /** Gets the text of a document. Without `version` it returns the current version. Fails if the document or the version does not exist. */
  getDocumentText(input: { documentId: string; version?: number }): Promise<DocumentText>;
};
