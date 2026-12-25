interface Sale {
  id: string;
  listingTitle: string;
  category: "vinyl" | "cds" | "books" | "audio_equipment" | "furniture" | "clothing" | "other";
  /** ISO time in UTC. */
  soldAt: string;
  buyerName: string;
  /** "completed": the buyer has paid and kept the item. "cancelled": the sale was called off before it was paid. "refunded": the item came back and the buyer got all the money back. */
  status: "completed" | "cancelled" | "refunded";
  /** What the buyer paid for the item, without shipping. All amounts are in US dollars. */
  itemPrice: number;
  /** What the buyer paid on top for shipping. */
  shippingCharged: number;
  /** What the marketplace kept as its fee. */
  marketplaceFee: number;
  /** What the seller paid for the shipping label. Null if there was no label, because the buyer picked the item up. */
  labelCost: number | null;
}

declare const tools: {
  /** Lists what the user has sold on the marketplace from day `from` to day `to`, such as "2026-03-01", both inclusive, newest first. Returns at most 200 sales. */
  listSales(input: { from: string; to: string }): Promise<{ sales: Sale[] }>;
};
