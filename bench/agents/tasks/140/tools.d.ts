interface NewsletterIssue {
  id: string;
  subject: string;
  status: "draft" | "scheduled" | "sent";
  /** UTC. `null` if no time has been set. */
  scheduledFor: string | null;
  /** UTC. `null` if the issue has not been sent. */
  sentAt: string | null;
  recipients: number | null;
}

interface ShopProduct {
  id: string;
  name: string;
  category: "books" | "home" | "stationery" | "toys" | "prints" | "clothing";
  /** Pence. 1295 means £12.95. */
  pricePence: number;
  /** The description as HTML, one or more paragraphs. */
  descriptionHtml: string;
  /** The address of the product page. */
  url: string;
  /** Pieces that can be sold online. 0 means sold out. */
  stock: number;
  /** `false` while the page is still being prepared. Customers cannot see the product then. */
  published: boolean;
  /** UTC, the time when the product was added to the shop. */
  addedAt: string;
}

declare const tools: {
  /** Lists the issues of the museum's newsletter, newest first. */
  listNewsletterIssues(input: { status?: NewsletterIssue["status"] }): Promise<NewsletterIssue[]>;

  /** Lists the products of the museum shop, the most recently added first, 12 per page. */
  listShopProducts(input: { category?: ShopProduct["category"]; page?: number }): Promise<{ products: ShopProduct[]; nextPage: number | null }>;

  /** Saves a text block as a draft that the newsletter editors can put into an issue. `text` is plain text; line breaks are kept. Nothing is sent. */
  saveDraft(input: { title: string; text: string }): Promise<{ draftId: string; title: string; characters: number }>;
};
