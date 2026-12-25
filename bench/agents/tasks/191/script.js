const TODAY = "2026-02-09";
const DAYS_AHEAD = 21;

const dayNumber = (date) => Date.parse(`${date.slice(0, 10)}T00:00:00Z`) / 86_400_000;
const today = dayNumber(TODAY);

const lots = await tools.listStock({});

const dated = lots
  .filter((lot) => lot.quantity > 0 && lot.bestBefore !== null)
  .map((lot) => ({ lot, daysLeft: dayNumber(lot.bestBefore) - today }))
  .sort((a, b) => a.daysLeft - b.daysLeft || a.lot.product.localeCompare(b.lot.product));

const describe = (lot) => ({
  product: lot.product,
  shelf: lot.shelf,
  quantity: lot.quantity,
  unit: lot.unit,
  bestBefore: lot.bestBefore,
});

// bestBefore is the last good day, so 0 days left means it is still good today.
return {
  today: TODAY,
  runningOut: dated
    .filter(({ daysLeft }) => daysLeft >= 0 && daysLeft <= DAYS_AHEAD)
    .map(({ lot, daysLeft }) => ({ ...describe(lot), daysLeft })),
  alreadyPast: dated
    .filter(({ daysLeft }) => daysLeft < 0)
    .map(({ lot, daysLeft }) => ({ ...describe(lot), daysPast: -daysLeft })),
};
