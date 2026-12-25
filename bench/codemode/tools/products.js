({ input: { minRating: 3.5 }, tools: { listProducts: () => ({ total: 520, products: Array.from({ length: 520 }, (_, n) => ({
    id: n, sku: "P" + n * 7919 % 100003, name: `Product ${n} "${["small", "medium", "large"][n % 3]}"`, brand: "Brand " + n * 31 % 14, price: (n * 7919 % 20000) / 100, stock: n % 5 * 3, rating: (20 + n * 13 % 31) / 10,
    description: "A sturdy and light item for daily use. Ships in two days from the nearest store.", tags: ["t" + n % 11, "u" + n % 7, "sale"], dimensions: { width: n % 40, height: n % 25, depth: null },
    reviews: Array.from({ length: n % 3 }, (_, k) => ({ stars: 1 + (n + k) % 5, text: "Works as described, would buy again." })) })) }) } })
