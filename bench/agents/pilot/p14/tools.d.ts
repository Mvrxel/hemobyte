type DocumentType = "liability_insurance" | "iso_27001" | "data_processing_agreement";

interface Supplier {
  id: string;
  name: string;
  /** Two-letter country code. */
  country: string;
  category: string;
  /** "onboarding" suppliers are not approved yet, "inactive" ones are no longer used. */
  status: "active" | "onboarding" | "inactive";
  contactName: string | null;
  contactEmail: string | null;
  phone: string | null;
}

interface SupplierDocument {
  id: string;
  supplierId: string;
  type: DocumentType;
  fileName: string;
  /** Date, YYYY-MM-DD. */
  validFrom: string;
  /** Last day on which the document is valid, YYYY-MM-DD, or null if it has no end date. */
  validUntil: string | null;
  /** ISO date-time in UTC. */
  uploadedAt: string;
}

interface DocumentRequest {
  id: string;
  supplierId: string;
  type: DocumentType;
  /** "open" until the supplier uploads the document or someone cancels the request. */
  status: "open" | "fulfilled" | "cancelled";
  /** Date, YYYY-MM-DD. */
  createdOn: string;
  /** Date, YYYY-MM-DD. */
  dueDate: string;
  message: string | null;
}

declare const tools: {
  /** Lists suppliers by id, 20 per page. The first page is 1. `nextPage` is null on the last page. */
  listSuppliers(input: { status?: Supplier["status"]; page?: number }): Promise<{ suppliers: Supplier[]; nextPage: number | null }>;

  /**
   * Lists the documents on file, oldest upload first, 20 per page. When a supplier sends a renewed certificate, the earlier one stays on file.
   * The first page is 1. `nextPage` is null on the last page.
   */
  listDocuments(input: { supplierId?: string; type?: DocumentType; page?: number }): Promise<{ documents: SupplierDocument[]; nextPage: number | null }>;

  /** Lists all requests for documents that were sent to suppliers. */
  listDocumentRequests(input: { supplierId?: string; type?: DocumentType; status?: DocumentRequest["status"] }): Promise<{ requests: DocumentRequest[] }>;

  /**
   * Creates a request for a document and emails it to the supplier's contact, with an upload link. `dueDate` is YYYY-MM-DD. `message` is added to the standard text of the email.
   * Fails for an unknown supplier and for a supplier without a contact email. Now and then it fails with "Service temporarily unavailable": nothing was created or sent then, and the same call can be made again.
   */
  createDocumentRequest(input: { supplierId: string; type: DocumentType; dueDate: string; message?: string }): Promise<DocumentRequest>;
};
