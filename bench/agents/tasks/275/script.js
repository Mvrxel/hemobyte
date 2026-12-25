const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// A busy error means that nothing was changed, so the same call can safely be made again.
async function retryWhenBusy(call) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await call();
    } catch (error) {
      if (attempt >= 8 || !/busy/i.test(String(error?.message))) throw error;
      await sleep(Math.min(250 * 2 ** (attempt - 1), 4000));
    }
  }
}

const suppliers = await retryWhenBusy(() => tools.listSuppliers({}));
const exact = suppliers.filter((s) => s.name.trim().toLowerCase() === "brevik");
const matches = exact.length ? exact : suppliers.filter((s) => s.name.toLowerCase().includes("brevik"));
if (matches.length !== 1) {
  return {
    problem: matches.length ? "Several suppliers match Brevik, nothing was changed" : "No supplier called Brevik, nothing was changed",
    suppliers: (matches.length ? matches : suppliers).map((s) => s.name),
  };
}
const supplier = matches[0];

const products = [];
let page = 1;
while (page !== null) {
  const result = await retryWhenBusy(() => tools.listProducts({ supplierId: supplier.id, status: "active", page }));
  products.push(...result.products);
  page = result.nextPage;
}

const changed = [];
const leftOnSale = [];
const failed = [];
const seen = new Set();

for (const product of products) {
  for (const variant of product.variants) {
    if (seen.has(variant.id)) continue;
    seen.add(variant.id);

    const item = { product: product.title, variant: variant.title };
    if (variant.regularPrice !== null) {
      leftOnSale.push({ ...item, price: variant.price, regularPrice: variant.regularPrice });
      continue;
    }

    // Whole cents keep the rounding exact: 10.00 becomes 10.60 and not 10.70.
    const cents = Math.round(variant.price * 100);
    const newPrice = Math.ceil((cents * 106) / 1000) / 10;
    if (Math.round(newPrice * 100) === cents) continue;

    try {
      const result = await retryWhenBusy(() => tools.updateVariantPrice({ variantId: variant.id, price: newPrice }));
      changed.push({ ...item, oldPrice: result.oldPrice, newPrice: result.newPrice });
    } catch (error) {
      failed.push({ ...item, price: variant.price, intendedPrice: newPrice, error: String(error?.message ?? error) });
    }
  }
}

return {
  supplier: supplier.name,
  activeProducts: products.length,
  changedCount: changed.length,
  changed,
  leftOnSale,
  failed,
};
