interface Supplier {
  id: string;
  name: string;
  /** What the supplier does for the practice. */
  service: string;
  /** Date, YYYY-MM-DD. */
  supplierSince: string;
  /** Last day of the business relationship, or null while the practice still works with the supplier. */
  endedOn: string | null;
  /** True if the supplier stores, sees or transports data about patients. */
  handlesPatientData: boolean;
  /**
   * Data processing agreement. "signed": signed by both sides. "sent": we sent it and wait for the supplier's signature.
   * "none": there is no agreement, which is fine for suppliers that do not handle patient data.
   */
  processingAgreement: "signed" | "sent" | "none";
  /** Date of the last signature, YYYY-MM-DD, or null if the agreement is not signed. */
  agreementSignedOn: string | null;
  contactName: string | null;
  contactEmail: string | null;
  /** Two-letter code of the country where data is stored, or null if unknown or not relevant. */
  dataLocation: string | null;
}

declare const tools: {
  /** Returns the practice's whole supplier register, sorted by name, including suppliers it no longer works with. */
  listSuppliers(input: {}): Promise<{ suppliers: Supplier[] }>;
};
