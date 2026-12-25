const today = "2026-01-06";

const purchases = await tools.listPurchases({ orderedSince: "2025-11-01" });
const arrived = purchases.filter((purchase) => purchase.status === "delivered" && purchase.price >= 15);

const policies = new Map();
const shopsWithoutRules = [];
await Promise.all(
  [...new Set(arrived.map((purchase) => purchase.shop))].map(async (shop) => {
    try {
      policies.set(shop, await tools.getReturnPolicy({ shop }));
    } catch (error) {
      shopsWithoutRules.push({ shop, error: error.message });
    }
  })
);

const addDays = (day, count) => {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + count);
  return date.toISOString().slice(0, 10);
};

const canGoBack = [];
const couldNotWorkOut = [];
let tooLate = 0;
let shopTakesNothingBack = 0;

for (const purchase of arrived) {
  const { shop, item, price, boughtBy, orderedOn, deliveredOn } = purchase;
  const policy = policies.get(shop);
  const countedFrom = policy?.countedFrom === "order" ? orderedOn : deliveredOn;

  if (!policy || (policy.days !== null && !countedFrom)) {
    couldNotWorkOut.push({ item, shop, price, boughtBy, orderedOn, deliveredOn });
    continue;
  }
  if (policy.days === null) {
    shopTakesNothingBack++;
    continue;
  }

  let lastDay = addDays(countedFrom, policy.days);
  const offer = policy.christmasOffer;
  const christmasOfferUsed =
    offer !== null && orderedOn >= offer.orderedFrom && orderedOn <= offer.orderedTo && offer.returnUntil > lastDay;
  if (christmasOfferUsed) lastDay = offer.returnUntil;

  if (lastDay < today) {
    tooLate++;
    continue;
  }
  canGoBack.push({
    lastDay,
    daysLeft: Math.round((Date.parse(lastDay) - Date.parse(today)) / 86400000),
    item,
    shop,
    price,
    boughtBy,
    returnPostage: policy.returnPostage,
    christmasOfferUsed,
  });
}

canGoBack.sort((a, b) => a.lastDay.localeCompare(b.lastDay) || b.price - a.price);

return { canGoBack, couldNotWorkOut, shopsWithoutRules, notReturnable: { tooLate, shopTakesNothingBack } };
