interface Product {
  id: string;
  title: string;
  /** active: on sale. draft: hidden from the shop. archived: no longer sold. */
  status: "active" | "draft" | "archived";
  /** Every product has at least one variant. `price` is the current price in US dollars. */
  variants: { id: string; title: string; sku: string; price: number; inStock: number }[];
}

interface LineItem {
  id: string;
  productId: string;
  variantId: string;
  /** Title of the product. */
  title: string;
  variantTitle: string;
  quantity: number;
  /** What the customer paid per piece in US dollars, after discounts. */
  unitPrice: number;
  /** How many of the pieces have been refunded already. */
  refundedQuantity: number;
}

interface Order {
  id: string;
  /** The number that the customer sees, for example "#1422". */
  number: string;
  customer: { id: string; name: string; email: string };
  /** Date and time in UTC, for example "2026-10-02T14:05:00Z". */
  placedAt: string;
  /** paid: not sent yet. shipped: on its way. delivered: arrived. cancelled: stopped before it was sent, and everything was refunded. */
  status: "paid" | "shipped" | "delivered" | "cancelled";
  discountCode: string | null;
  lineItems: LineItem[];
  /** In US dollars. */
  shippingCost: number;
  /** What the customer paid for the whole order in US dollars, including shipping. */
  total: number;
}

declare const tools: {
  /** Finds products, in any status, whose title contains all the words of the query. Upper and lower case do not matter. */
  searchProducts(input: { query: string }): Promise<{ products: Product[] }>;

  /** Lists orders, newest first, 25 per page. `placedFrom` and `placedTo` are dates in UTC (YYYY-MM-DD), both inclusive. Pages start at 1; `nextPage` is null on the last page. */
  listOrders(input: {
    status?: Order["status"];
    placedFrom?: string;
    placedTo?: string;
    page?: number;
  }): Promise<{ orders: Order[]; nextPage: number | null }>;

  /** Refunds one or more line items of an order to the payment method of the customer, at the price that was paid. The customer is not notified. The payment provider times out now and then: the call then fails with an error that starts with "503", nothing is refunded, and the same call can be made again. Asking for more pieces than are left to refund is also an error. */
  createRefund(input: {
    orderId: string;
    lines: { lineItemId: string; quantity: number }[];
    /** Internal remark. */
    reason?: string;
  }): Promise<{ refundId: string; orderId: string; /** In US dollars. */ amount: number }>;

  /** Sends a plain-text email from the shop's address to one recipient. */
  sendEmail(input: { to: string; subject: string; body: string }): Promise<{ messageId: string }>;
};
