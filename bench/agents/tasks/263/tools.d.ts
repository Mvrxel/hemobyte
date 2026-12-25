interface InvoiceLine {
  description: string;
  /** `accommodation` covers everything charged per night, including city tax. */
  category: "conference" | "catering" | "accommodation" | "other";
  quantity: number;
  /** Euros per unit, including VAT. */
  unitPriceGross: number;
  /** Euros for the whole line, including VAT. */
  amountGross: number;
  /** VAT rate in percent. */
  vatRate: number;
}

interface Invoice {
  number: string;
  supplier: string;
  /** YYYY-MM-DD */
  invoiceDate: string;
  dueDate: string;
  subject: string;
  currency: "EUR";
  lines: InvoiceLine[];
  /** Sum of all lines in euros, including VAT. */
  totalGross: number;
  status: "received" | "approved" | "paid";
}

interface CalendarEvent {
  id: string;
  title: string;
  /** First and last day, YYYY-MM-DD. */
  startDate: string;
  endDate: string;
  location: string | null;
}

interface Participant {
  name: string;
  /** `null` for people from outside. */
  employeeId: string | null;
  role: "participant" | "facilitator";
  registration: "registered" | "cancelled";
  /** Check-in at the event desk, local time in Austria with offset. `null` if the person did not come. */
  checkedInAt: string | null;
  /** Nights stayed according to the hotel's room list. 0 for people who went home in the evening or did not come. */
  nights: number;
}

interface Employee {
  id: string;
  name: string;
  jobTitle: string;
  departmentId: string;
}

interface Department {
  id: string;
  name: string;
  costCenter: string;
}

declare const tools: {
  /** Gets a supplier invoice by its number. Fails if it does not exist. */
  getInvoice(input: { number: string }): Promise<Invoice>;

  /** Finds events whose title contains the text, in any case. `from` and `to` are days (YYYY-MM-DD), both included, and are compared with the first day of the event. */
  searchEvents(input: { text: string; from?: string; to?: string }): Promise<{ events: CalendarEvent[] }>;

  /** Lists everybody who was registered for an event, with check-in and nights. */
  listParticipants(input: { eventId: string }): Promise<{ participants: Participant[] }>;

  /** Gets employees by id, at most 20 ids per call, in the order of the ids. Fails if an id does not exist. */
  getEmployees(input: { ids: string[] }): Promise<{ employees: Employee[] }>;

  /** Lists all departments with their cost centers. */
  listDepartments(input: {}): Promise<{ departments: Department[] }>;
};
