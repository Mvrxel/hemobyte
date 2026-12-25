const pallets = [
  { lengthCm: 120, widthCm: 80, heightCm: 140, weightKg: 340 },
  { lengthCm: 120, widthCm: 80, heightCm: 140, weightKg: 410 },
];
const { quotes } = await tools.requestQuotes({
  from: { country: "NL", postcode: "8013" },
  to: { country: "BE", postcode: "8000" },
  pallets,
  collectionDate: "2026-12-14",
});

const maxTransitDays = 3; // Monday 14 to Thursday 17 December
const roundCents = (euros) => Math.round(Number((euros * 100).toFixed(4))) / 100;

function surchargeCost(surcharge, basePrice) {
  switch (surcharge.basis) {
    case "percent_of_base":
      return (basePrice * surcharge.value) / 100;
    case "per_shipment":
      return surcharge.value;
    case "per_pallet":
      return surcharge.value * pallets.length;
    default:
      throw new Error(`Unknown surcharge basis: ${surcharge.basis}`);
  }
}

const offers = quotes.map((quote) => {
  // Everything that is always charged, plus the tail lift even where it is optional.
  const charged = quote.surcharges
    .filter((s) => !s.optional || s.code === "tail_lift")
    .map((s) => ({ label: s.label, cost: surchargeCost(s, quote.basePrice) }));
  return {
    carrier: quote.carrier,
    service: quote.service,
    totalWithoutVat: roundCents(charged.reduce((sum, s) => sum + s.cost, quote.basePrice)),
    basePrice: quote.basePrice,
    surcharges: charged.map((s) => ({ label: s.label, cost: roundCents(s.cost) })),
    transitDays: quote.transitDays,
    hasTailLift: quote.surcharges.some((s) => s.code === "tail_lift"),
    rating: quote.rating,
    validUntil: quote.validUntil,
  };
});

const suitable = offers
  .filter((o) => o.hasTailLift && o.transitDays <= maxTransitDays)
  .sort((a, b) => a.totalWithoutVat - b.totalWithoutVat);

return {
  cheapest: suitable[0] ?? null,
  otherSuitable: suitable.slice(1),
  unsuitable: offers
    .filter((o) => !suitable.includes(o))
    .map((o) => ({
      carrier: o.carrier,
      service: o.service,
      transitDays: o.transitDays,
      hasTailLift: o.hasTailLift,
    })),
};
