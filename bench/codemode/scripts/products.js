async ({ minRating }) => {
  // One large reply: filter it, group it and return a small table
  const { products } = await listProducts({ includeReviews: true });

  const inStock = products.filter((p) => p.stock > 0 && p.rating >= minRating);
  const byBrand = inStock.reduce((acc, product) => {
    const { brand, price, rating } = product;
    acc[brand] ??= { brand, count: 0, totalPrice: 0, best: null };
    acc[brand].count += 1;
    acc[brand].totalPrice += price;
    if (!acc[brand].best || rating > acc[brand].best.rating) {
      acc[brand].best = { name: product.name, rating };
    }
    return acc;
  }, {});

  return Object.values(byBrand)
    .map(({ totalPrice, ...rest }) => ({ ...rest, averagePrice: Number((totalPrice / rest.count).toFixed(2)) }))
    .sort((a, b) => b.count - a.count || a.brand.localeCompare(b.brand));
}
