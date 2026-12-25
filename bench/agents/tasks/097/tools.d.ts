interface DocumentInfo {
  id: string;
  title: string;
  folder: string;
  status: "draft" | "current" | "archived";
  pages: number;
  /** UTC, ISO 8601. */
  updatedAt: string;
}

declare const tools: {
  /** Finds documents whose title contains all the words of `query`, in upper or lower case. Most recently updated first. */
  searchDocuments(input: { query: string }): Promise<DocumentInfo[]>;

  /**
   * Returns one document with its whole text as plain text.
   * A numbered document starts with a few lines of title. Then each section starts with a line of its own with number, full stop, space and section title,
   * such as "4. Holidays", and the text of the section follows until the next such line. Long lines are broken at the width of the page.
   */
  getDocument(input: { id: string }): Promise<DocumentInfo & { text: string }>;
};
