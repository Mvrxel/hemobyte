interface Subscriber {
  id: string;
  email: string;
  firstName: string | null;
  /** Only "subscribed" people get mail. "bounced" means that the mailbox could not be reached before. */
  status: "subscribed" | "unsubscribed" | "bounced";
  /** Day on which the person joined the list, "YYYY-MM-DD". */
  joinedOn: string;
  /** Last time the person opened one of our emails, in UTC. `null` if that never happened. */
  lastOpenAt: string | null;
  tags: string[];
}

interface Template {
  id: string;
  name: string;
  subject: string;
  updatedOn: string;
}

interface ShopOrder {
  id: string;
  customerName: string;
  /** As typed in at the checkout. */
  email: string;
  /** In US dollars, with shipping. */
  total: number;
  status: "paid" | "shipped" | "refunded";
  placedAt: string;
}

declare const tools: {
  /** Lists everyone on the newsletter list, in the order in which they were added, 50 per page. The first page is 1. */
  listSubscribers(input: { page?: number }): Promise<{ subscribers: Subscriber[]; nextPage: number | null; total: number }>;
  /** Lists the saved email templates. */
  listTemplates(input: {}): Promise<{ templates: Template[] }>;
  /** Sends a template to up to 20 subscribers at once. `sent` has the ids of the people it went out to; `failed` has the others with the reason. A repeated call sends the email again. */
  sendTemplate(input: { templateId: string; subscriberIds: string[] }): Promise<{ sent: string[]; failed: { subscriberId: string; reason: string }[] }>;
  /** Adds a tag to any number of subscribers. The tag is made if it does not exist yet. */
  addTag(input: { tag: string; subscriberIds: string[] }): Promise<{ tagged: number }>;
  /** Lists orders of the web shop, newest first, 30 per page. `placedFrom` and `placedTo` are days ("YYYY-MM-DD"), both included. The first page is 1. */
  listOrders(input: { placedFrom?: string; placedTo?: string; page?: number }): Promise<{ orders: ShopOrder[]; nextPage: number | null }>;
};
