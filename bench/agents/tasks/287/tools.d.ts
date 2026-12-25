interface Customer {
  id: string;
  title: "Mr" | "Mrs" | "Ms" | null;
  firstName: string;
  lastName: string;
  street: string;
  postcode: string;
  /** Danish town, sometimes with a district letter, such as "Aarhus N" or "Odense C". */
  city: string;
  email: string | null;
  phone: string | null;
}

interface CaseSummary {
  id: string;
  customerId: string;
  productType: "stroller" | "car_seat" | "high_chair" | "cot" | "other";
  productName: string;
  /** Short English title written by our staff. */
  subject: string;
  openedOn: string;
  status: "open" | "waiting_for_customer" | "waiting_for_parts" | "closed";
  /** Name of the colleague who handles the case, or null if nobody does yet. */
  handler: string | null;
}

interface CaseDetails extends CaseSummary {
  purchasedOn: string | null;
  /** Oldest first. */
  entries: {
    at: string;
    /** "message_in" came from the customer, "message_out" went to the customer, "note" is only for staff. */
    type: "message_in" | "message_out" | "note";
    author: string;
    text: string;
  }[];
}

declare const tools: {
  /** Finds customers by last name. The name must be spelled exactly, but upper and lower case do not matter. `city` matches the start of the town name. */
  searchCustomers(input: { lastName: string; city?: string }): Promise<{ customers: Customer[] }>;

  /** Lists all cases of one customer, newest first. */
  listCases(input: { customerId: string }): Promise<{ cases: CaseSummary[] }>;

  /** Returns one case with its messages and notes. Throws if the case number is unknown. */
  getCase(input: { caseId: string }): Promise<CaseDetails>;
};
