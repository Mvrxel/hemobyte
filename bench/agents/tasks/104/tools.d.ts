interface SharedDocument {
  id: string;
  name: string;
  kind: "premises_lease" | "equipment_rental" | "insurance" | "consignment" | "other";
  /** The other party. */
  sharedWith: string;
  /** UTC. */
  updatedAt: string;
  versionCount: number;
}

interface DocumentVersion {
  id: string;
  documentId: string;
  /** 1 for the first draft, then counting up. */
  number: number;
  uploadedBy: string;
  /** UTC. */
  uploadedAt: string;
  comment: string | null;
}

declare const tools: {
  /** Lists the documents in the shared folder, most recently updated first. */
  listDocuments(input: { kind?: SharedDocument["kind"] }): Promise<{ documents: SharedDocument[] }>;

  /** Lists all versions of a document, newest first. */
  listVersions(input: { documentId: string }): Promise<{ versions: DocumentVersion[] }>;

  /**
   * Returns the full text of one version as plain text. In contracts a few title lines come first. Then each clause
   * starts with its number and heading on a line of their own, such as "6. Parking", and its wording follows on the
   * next lines, up to the next heading. Lines are separated by "\n", and a clause can have blank lines in it.
   */
  getVersionText(input: { versionId: string }): Promise<{ versionId: string; text: string }>;
};
