const nights = ["2026-10-24", "2026-10-25"];
const vehicleLengthM = 7.4;
const maxPricePerNight = 35;
const radiusKm = 50; // the most the search allows

const { places } = await tools.searchPlaces({ query: "Annecy" });
const isTown = (place) => place.type === "city" || place.type === "village";
const annecy =
  places.find((place) => isTown(place) && place.name.trim().toLowerCase() === "annecy") ??
  places.find((place) => isTown(place) && /annecy/i.test(place.name)) ??
  places.find((place) => /annecy/i.test(place.name));
if (!annecy) {
  return { error: "Annecy was not found", places };
}

const { campsites } = await tools.findCampsites({ lat: annecy.lat, lon: annecy.lon, radiusKm });

const checked = campsites
  .map((site) => {
    const isOpen = nights.every((night) =>
      site.openPeriods.some((period) => period.firstNight.slice(0, 10) <= night && period.lastNight.slice(0, 10) >= night)
    );
    // October is low season. Rounded to cents, so that exactly 35 euros still passes.
    const totalPerNight =
      site.electricity === null ? null : Math.round((site.pitchPrice.lowSeason + site.electricity.pricePerNight) * 100) / 100;

    const reasons = [];
    if (!isOpen) reasons.push("not open on both nights");
    if (site.maxVehicleLengthM === null) reasons.push("does not say how long a vehicle it takes");
    else if (site.maxVehicleLengthM < vehicleLengthM) reasons.push(`takes vehicles up to ${site.maxVehicleLengthM} m only`);
    if (totalPerNight === null) reasons.push("no electric hook-up");
    else if (totalPerNight > maxPricePerNight) reasons.push(`costs ${totalPerNight} euros a night with electricity`);

    return { site, totalPerNight, reasons };
  })
  .sort((a, b) => a.site.distanceKm - b.site.distanceKm);

const suitable = checked.filter(({ reasons }) => reasons.length === 0);
const closest = suitable.slice(0, 3);
const furthestShownKm = closest.length === 3 ? closest[2].site.distanceKm : Infinity;

return {
  searchedAround: { name: annecy.name, type: annecy.type, region: annecy.region, country: annecy.country },
  radiusKm,
  campsitesInRadius: campsites.length,
  suitableInRadius: suitable.length,
  closest: closest.map(({ site, totalPerNight }) => ({
    name: site.name,
    town: site.town,
    distanceKm: site.distanceKm,
    stars: site.stars,
    maxVehicleLengthM: site.maxVehicleLengthM,
    pitchPerNight: site.pitchPrice.lowSeason,
    electricityPerNight: site.electricity.pricePerNight,
    amps: site.electricity.amps,
    totalPerNight,
    totalForBothNights: Math.round(totalPerNight * nights.length * 100) / 100,
    openPeriod: site.openPeriods.find(
      (period) => period.firstNight.slice(0, 10) <= nights[0] && period.lastNight.slice(0, 10) >= nights[0]
    ),
    motorhomeServicePoint: site.motorhomeServicePoint,
    phone: site.phone,
  })),
  // Nearer places that fail on something, nearest first.
  closerButNotSuitable: checked
    .filter(({ site, reasons }) => reasons.length > 0 && site.distanceKm < furthestShownKm)
    .slice(0, 10)
    .map(({ site, reasons }) => ({ name: site.name, town: site.town, distanceKm: site.distanceKm, reasons })),
};
