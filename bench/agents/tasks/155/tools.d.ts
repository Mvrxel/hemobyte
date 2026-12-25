interface Campaign {
  id: string;
  title: string;
  /** ISO time in UTC. */
  opensAt: string;
  /** ISO time in UTC. */
  closesAt: string;
  state: "draft" | "open" | "closed";
  orderCount: number;
}

interface PreOrder {
  id: string;
  memberName: string;
  squad: "juniors" | "seniors" | "masters" | "coaches";
  status: "paid" | "awaiting_payment" | "cancelled";
  lines: {
    /** Product name, e.g. "Club hoodie". */
    product: string;
    colour: string;
    /** Null for products that come in one size. */
    size: "XS" | "S" | "M" | "L" | "XL" | "XXL" | null;
    quantity: number;
    /** Pounds for one piece. */
    unitPrice: number;
  }[];
}

interface Contact {
  id: string;
  name: string;
  company: string | null;
  email: string;
  phone: string | null;
}

declare const tools: {
  /** Lists the pre-order campaigns of the club shop, newest first. */
  listCampaigns(input: {}): Promise<Campaign[]>;

  /** Lists the orders placed in one campaign, in the order in which they came in, 25 per page. */
  listPreOrders(input: { campaignId: string; page?: number }): Promise<{ orders: PreOrder[]; nextPage: number | null }>;

  /** Searches the address book by any part of a name or company. Upper and lower case make no difference. */
  searchContacts(input: { query: string }): Promise<Contact[]>;

  /** Sends an e-mail from the club shop's address straight away. The body is plain text. */
  sendEmail(input: { to: string; subject: string; body: string }): Promise<{ messageId: string }>;
};
