const MAX_PRICE = 240;

const { listings } = await tools.listListings({});
const wanted = "casa lavanda";
let matches = listings.filter((l) => l.title.trim().toLowerCase() === wanted);
if (matches.length === 0) matches = listings.filter((l) => l.title.toLowerCase().includes(wanted));
if (matches.length !== 1) {
  return {
    problem: matches.length === 0 ? "No home called Casa Lavanda found." : "Several homes match Casa Lavanda.",
    nothingChanged: true,
    listings: (matches.length > 0 ? matches : listings).map((l) => ({ id: l.id, title: l.title, town: l.town, status: l.status })),
  };
}
const home = matches[0];

// At most 31 nights per call, so one call per month
const months = await Promise.all([
  tools.getCalendar({ listingId: home.id, from: "2026-07-01", to: "2026-07-31" }),
  tools.getCalendar({ listingId: home.id, from: "2026-08-01", to: "2026-08-31" }),
]);

const weekday = (date) => new Date(`${date}T00:00:00Z`).getUTCDay();
const weekendNights = months
  .flatMap((m) => m.nights)
  .filter((n) => weekday(n.date) === 5 || weekday(n.date) === 6)
  .sort((a, b) => a.date.localeCompare(b.date));

const planned = [];
const alreadyAtOrAboveLimit = [];
for (const night of weekendNights) {
  if (night.status !== "available") continue;
  // Calculated in cents to avoid floating point errors when rounding
  const raised = Math.round((Math.round(night.price * 100) * 112) / 10000);
  const newPrice = Math.min(raised, MAX_PRICE);
  if (newPrice > night.price) {
    planned.push({
      date: night.date,
      night: weekday(night.date) === 5 ? "Friday" : "Saturday",
      oldPrice: night.price,
      newPrice,
    });
  } else {
    // The limit must not turn the increase into a price cut
    alreadyAtOrAboveLimit.push({ date: night.date, price: night.price });
  }
}

// At most 10 nights per call. A failed call changes none of its nights.
const changed = [];
const failed = [];
for (let i = 0; i < planned.length; i += 10) {
  const batch = planned.slice(i, i + 10);
  try {
    await tools.updateNightPrices({
      listingId: home.id,
      nights: batch.map((n) => ({ date: n.date, price: n.newPrice })),
    });
    changed.push(...batch);
  } catch (error) {
    failed.push({ error: error.message, nights: batch });
  }
}

return {
  home: { title: home.title, town: home.town, status: home.status },
  changedCount: changed.length,
  changed,
  failed,
  leftAsTheyAre: {
    booked: weekendNights.filter((n) => n.status === "booked").map((n) => n.date),
    blocked: weekendNights.filter((n) => n.status === "blocked").map((n) => n.date),
    alreadyAtOrAboveLimit,
  },
};
