interface ShopProduct {
  id: number;
  /** The seller's own article number, unique in the shop. */
  sku: string;
  title: string;
  /** Pieces that can be sold right now. */
  quantity: number;
  /** Price in pounds. */
  price: number;
  visibility: "published" | "hidden";
  category: "rings" | "earrings" | "necklaces" | "bracelets" | "other";
}

interface MarketplaceListing {
  listingId: string;
  /** The seller's own article number as entered on the listing; null when it was left empty. */
  sku: string | null;
  title: string;
  /** Pieces offered on the marketplace. A live listing with 0 pieces is shown as sold out. */
  quantity: number;
  /** Price in pounds. */
  price: number;
  /** An ended listing can no longer be seen by buyers. Relisting an article makes a new listing with a new id. */
  state: "live" | "ended";
  /** Day the listing runs out or ran out, "YYYY-MM-DD". */
  endsOn: string;
  views: number;
}

declare const tools: {
  /** Lists all products of the seller's own web shop, sorted by article number. */
  listShopProducts(input: { category?: ShopProduct["category"] }): Promise<ShopProduct[]>;

  /** Lists the seller's listings on the marketplace. Without `state` it returns live and ended ones. */
  listMarketplaceListings(input: { state?: MarketplaceListing["state"] }): Promise<MarketplaceListing[]>;
};
