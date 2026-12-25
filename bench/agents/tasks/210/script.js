const PAGE_LIMIT = 200;
const DAY = 24 * 60 * 60 * 1000;
const toDay = (ms) => new Date(ms).toISOString().slice(0, 10);
const cents = (amount) => Math.round((amount ?? 0) * 100);

const salesById = new Map();
const incompleteDays = [];

// The tool returns at most 200 sales, so split the period until every part fits.
async function load(fromMs, toMs) {
  const { sales } = await tools.listSales({ from: toDay(fromMs), to: toDay(toMs) });
  if (sales.length >= PAGE_LIMIT && fromMs < toMs) {
    const middle = fromMs + Math.floor((toMs - fromMs) / DAY / 2) * DAY;
    await load(fromMs, middle);
    await load(middle + DAY, toMs);
    return;
  }
  if (sales.length >= PAGE_LIMIT) incompleteDays.push(toDay(fromMs));
  for (const sale of sales) salesById.set(sale.id, sale);
}

await load(Date.parse("2026-01-01T00:00:00Z"), Date.parse("2026-06-30T00:00:00Z"));

const records = [...salesById.values()].filter((sale) => sale.category === "vinyl");
const kept = records
  .filter((sale) => sale.status === "completed")
  .sort((a, b) => a.soldAt.localeCompare(b.soldAt));

const sum = (pick) => kept.reduce((total, sale) => total + cents(pick(sale)), 0);
const itemPrices = sum((sale) => sale.itemPrice);
const shipping = sum((sale) => sale.shippingCharged);
const fees = sum((sale) => sale.marketplaceFee);
const labels = sum((sale) => sale.labelCost);
const net = itemPrices + shipping - fees - labels;

return {
  period: "2026-01-01 to 2026-06-30",
  currency: "USD",
  owedToBrother: Math.round(net / 2) / 100,
  netProceeds: net / 100,
  itemPrices: itemPrices / 100,
  shippingCharged: shipping / 100,
  marketplaceFees: fees / 100,
  labelCosts: labels / 100,
  recordSalesCounted: kept.length,
  recordSalesSkipped: {
    cancelled: records.filter((sale) => sale.status === "cancelled").length,
    refunded: records.filter((sale) => sale.status === "refunded").length,
  },
  // Days with more sales than the tool can return; the total is too low if there are any.
  incompleteDays,
  counted: kept.map((sale) => ({
    soldOn: sale.soldAt.slice(0, 10),
    title: sale.listingTitle,
    net:
      (cents(sale.itemPrice) +
        cents(sale.shippingCharged) -
        cents(sale.marketplaceFee) -
        cents(sale.labelCost)) /
      100,
  })),
};
