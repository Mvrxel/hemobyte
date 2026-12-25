interface Signup {
  id: string;
  /** Local time of the shop, without offset, such as 2026-10-10T09:12:00 */
  signedUpAt: string;
  /** `tablet` is the form on the tablet at the market stall, `website` is the form in the web shop. */
  source: "tablet" | "website";
  name: string;
  /** Exactly as the person typed it. It is not checked. Null if left empty. */
  email: string | null;
  phone: string | null;
  /** True if the person ticked "Send me news". */
  wantsNews: boolean;
}

interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  tags: string[];
  /** YYYY-MM-DD */
  createdOn: string;
  orderCount: number;
}

declare const tools: {
  /** Lists sign-ups between two days (YYYY-MM-DD, local, both included), oldest first. Sign-ups are not customers yet. */
  listSignups(input: { from: string; to: string }): Promise<{ signups: Signup[] }>;

  /** Looks up a customer by email address. Upper and lower case do not matter. `customer` is null if nobody has this address. */
  findCustomer(input: { email: string }): Promise<{ customer: Customer | null }>;

  /** Adds a customer. Throws "Invalid email address: ..." if the address cannot exist, and "Already a customer: ..." if the address is taken. */
  createCustomer(input: { name: string; email: string; phone?: string | null; tags?: string[] }): Promise<Customer>;

  /** Puts a tag on a customer. Does nothing if the customer already has it. */
  addTag(input: { customerId: string; tag: string }): Promise<Customer>;

  /** Sends one of the saved emails to a customer right away. */
  sendTemplate(input: { customerId: string; template: "welcome" | "order_ready" | "we_miss_you" }): Promise<{ messageId: string; sentTo: string }>;
};
