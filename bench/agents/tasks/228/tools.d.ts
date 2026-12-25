interface Account {
  id: string;
  name: string;
  /** `customer`: buys from us now. `former_customer`: no longer buys. `prospect`: has never bought. */
  type: "prospect" | "customer" | "former_customer";
  street: string;
  city: string;
  state: string;
  postcode: string;
  industry: string | null;
}

interface Contact {
  id: string;
  accountId: string;
  name: string;
  jobTitle: string | null;
  /** True for the main contact. Every account has exactly one. */
  isPrimary: boolean;
  phone: string | null;
  email: string | null;
}

interface Deal {
  id: string;
  accountId: string;
  name: string;
  status: "open" | "won" | "lost";
  /** Value in Australian dollars without GST, or `null` if it has not been estimated yet. */
  value: number | null;
  expectedCloseDate: string | null;
}

interface Order {
  id: string;
  accountId: string;
  /** YYYY-MM-DD */
  orderDate: string;
  status: "confirmed" | "shipped" | "delivered" | "cancelled";
  /** Total in Australian dollars without GST. */
  total: number;
}

interface SupportCase {
  id: string;
  accountId: string;
  type: "complaint" | "question" | "return";
  subject: string;
  /** Every status except `closed` means that the case is still open. */
  status: "new" | "in_progress" | "waiting_for_customer" | "closed";
  openedOn: string;
}

declare const tools: {
  /** Lists accounts in one city, by name. The city must be written in full. */
  listAccounts(input: { city: string; type?: Account["type"] }): Promise<{ accounts: Account[] }>;

  /** Lists the contacts of one account. */
  listContacts(input: { accountId: string }): Promise<{ contacts: Contact[] }>;

  /** Lists the deals of one account, of all statuses unless `status` is given. */
  listDeals(input: { accountId: string; status?: Deal["status"] }): Promise<{ deals: Deal[] }>;

  /** Lists the orders of one account, newest first. `limit` is the largest number of orders to return, 10 if it is left out. */
  listOrders(input: { accountId: string; limit?: number }): Promise<{ orders: Order[] }>;

  /** Lists the support cases of several accounts at once, closed cases included. */
  listCases(input: { accountIds: string[] }): Promise<{ cases: SupportCase[] }>;
};
