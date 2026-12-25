interface System {
  id: string;
  name: string;
  purpose: string;
  /** `planned`: not in use yet. `live`: in use. `retired`: switched off. */
  lifecycle: "planned" | "live" | "retired";
  /** Kind of personal data in the system. `special` means health data and other sensitive data. */
  personalData: "none" | "ordinary" | "special";
  /** The supplier that runs the system for us. `null` if we run it ourselves. */
  supplierId: string | null;
  /** Person in our company who is responsible for the system. `null` if nobody is registered. */
  ownerId: string | null;
  hostingCountry: string;
  /** YYYY-MM-DD */
  liveSince: string | null;
}

interface Supplier {
  id: string;
  name: string;
  country: string;
  contactEmail: string | null;
}

interface Agreement {
  id: string;
  supplierId: string;
  /** `dpa` is a data processing agreement, `msa` a master services agreement, `nda` a non-disclosure agreement */
  type: "msa" | "dpa" | "nda" | "order_form";
  title: string;
  /** YYYY-MM-DD, `null` while it has not been signed by both sides */
  signedOn: string | null;
  /** Last day on which the agreement is valid, YYYY-MM-DD. `null` if it has no end date. */
  validUntil: string | null;
}

interface Person {
  id: string;
  name: string;
  email: string;
  department: string;
  jobTitle: string;
}

declare const tools: {
  /** Lists all systems in the application inventory, in every lifecycle state, sorted by name. */
  listSystems(input: {}): Promise<{ systems: System[] }>;

  /** Lists all suppliers from the purchasing system. */
  listSuppliers(input: {}): Promise<{ suppliers: Supplier[] }>;

  /** Lists all agreements with one supplier: old, current and unsigned ones. The list is empty if there are none. */
  listAgreements(input: { supplierId: string }): Promise<{ agreements: Agreement[] }>;

  /** Looks up one person in the staff directory. Throws an error if the id does not exist. */
  getPerson(input: { personId: string }): Promise<Person>;
};
