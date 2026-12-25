interface Appointment {
  id: string;
  /** YYYY-MM-DD */
  date: string;
  /** Local time, HH:MM */
  start: string;
  end: string;
  kind: "visit" | "call" | "private";
  title: string;
  /** Null for private appointments. */
  customerId: string | null;
  /** The person to meet, one of the contacts of the customer. */
  contactId: string | null;
  status: "planned" | "done" | "cancelled";
}

interface Customer {
  id: string;
  name: string;
  address: { street: string; postcode: string; city: string };
  contacts: { id: string; name: string; role: string; phone: string | null }[];
  priceList: "A" | "B" | "C";
  /** YYYY-MM-DD */
  createdOn: string;
}

interface Order {
  number: string;
  customerId: string;
  /** YYYY-MM-DD */
  orderedOn: string;
  season: string;
  pieces: number;
  /** In euros, before VAT. */
  amount: number;
  status: "confirmed" | "delivered" | "cancelled";
}

interface Invoice {
  number: string;
  customerId: string;
  issuedOn: string;
  /** Last day to pay, YYYY-MM-DD. */
  dueOn: string;
  /** In euros, with VAT. */
  total: number;
  /** What has been paid so far, in euros. Customers sometimes pay in parts. */
  paid: number;
}

declare const tools: {
  /** Lists appointments between two days (YYYY-MM-DD, both included) in order of time, cancelled ones too. */
  listAppointments(input: { from: string; to: string }): Promise<{ appointments: Appointment[] }>;

  /** Returns one customer with its contacts. */
  getCustomer(input: { id: string }): Promise<Customer>;

  /** Lists the orders of one customer, newest first. `limit` is 10 if not given. */
  listOrders(input: { customerId: string; limit?: number }): Promise<{ orders: Order[] }>;

  /** Lists all invoices of one customer, paid and unpaid, newest first. */
  listInvoices(input: { customerId: string }): Promise<{ invoices: Invoice[] }>;
};
