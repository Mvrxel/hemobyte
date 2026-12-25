const [products, listings] = await Promise.all([
  tools.listShopProducts({}),
  tools.listMarketplaceListings({ state: "live" }),
]);

// Article numbers on the marketplace are typed in by hand, so ignore case, spaces and punctuation.
const skuKey = (sku) => (sku ?? "").toUpperCase().replace(/[^\p{L}\p{N}]/gu, "");
const titleKey = (title) => title.trim().toLowerCase().replace(/\s+/g, " ");

const live = listings.filter((l) => l.state === "live");
const listingsBySku = new Map();
const withoutSku = [];
for (const l of live) {
  const key = skuKey(l.sku);
  if (!key) {
    withoutSku.push(l);
  } else {
    listingsBySku.set(key, [...(listingsBySku.get(key) ?? []), l]);
  }
}

const compared = products
  .filter((p) => listingsBySku.has(skuKey(p.sku)))
  .map((p) => {
    const found = listingsBySku.get(skuKey(p.sku));
    return {
      sku: p.sku,
      title: p.title,
      shopQuantity: p.quantity,
      marketplaceQuantity: found.reduce((sum, l) => sum + l.quantity, 0),
      hiddenInShop: p.visibility === "hidden",
      // Only given when the piece has more than one live listing; the quantity above is their sum.
      ...(found.length > 1
        ? { liveListings: found.map((l) => ({ listingId: l.listingId, title: l.title, quantity: l.quantity })) }
        : {}),
    };
  });
const different = compared.filter((c) => c.shopQuantity !== c.marketplaceQuantity);

return {
  piecesInBothPlaces: compared.length,
  differentQuantity: different.filter((c) => !c.hiddenInShop),
  differentQuantityButHiddenInShop: different.filter((c) => c.hiddenInShop),
  // These cannot be matched by article number; shop pieces with the same title are given as a hint.
  liveListingsWithoutArticleNumber: withoutSku.map((l) => ({
    listingId: l.listingId,
    title: l.title,
    marketplaceQuantity: l.quantity,
    shopPiecesWithSameTitle: products
      .filter((p) => titleKey(p.title) === titleKey(l.title))
      .map((p) => ({ sku: p.sku, shopQuantity: p.quantity, visibility: p.visibility })),
  })),
};
