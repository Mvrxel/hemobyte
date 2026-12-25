interface DocumentInfo {
  id: string;
  title: string;
  fileName: string;
  category: "nda" | "services" | "purchase" | "licence" | "other";
  /** `template`: our own standard text. `received`: sent to us by another party. `signed`: final version signed by both sides. */
  origin: "template" | "received" | "signed";
  /** `superseded` means that a newer version of the same document exists */
  status: "current" | "superseded";
  /** The other party, `null` for templates */
  counterparty: string | null;
  /** UTC time */
  uploadedAt: string;
  uploadedBy: string;
}

declare const tools: {
  /** Lists documents in the legal department's library, newest first. All filters are optional; `counterparty` also matches a part of the name. */
  listDocuments(input: {
    category?: DocumentInfo["category"];
    origin?: DocumentInfo["origin"];
    status?: DocumentInfo["status"];
    counterparty?: string;
  }): Promise<{ documents: DocumentInfo[] }>;

  /**
   * Returns the plain text of a document, with the line breaks of the original file. Agreements start with the title and the parties. After that, each clause
   * begins on a new line with its number, a full stop and its heading, for example "4. Permitted disclosure"; the wording of the clause follows on the next
   * lines and goes on until the next heading. No other line begins with a number and a full stop. The signature page is left out.
   */
  getDocumentText(input: { documentId: string }): Promise<{ documentId: string; pageCount: number; text: string }>;
};
