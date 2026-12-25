const SINCE = "2026-03-14"; // Saturday
const MAX_KM = 15;
const PARALLEL = 5;

const { pets } = await tools.listMyPets({});
const miso = pets.find((pet) => pet.species === "cat" && pet.name.trim().toLowerCase() === "miso");
if (!miso) {
  return {
    error: "No cat called Miso in the account",
    pets: pets.map((pet) => ({ name: pet.name, species: pet.species })),
  };
}

const digits = (chip) => (chip ?? "").replace(/\D/g, "");
const misoChip = digits(miso.chipNumber);

// The search has no 15 km radius, so search 25 km and filter by distance.
const nearby = new Map();
let page = 1;
while (page) {
  const result = await tools.searchFoundReports({
    postalCode: miso.homePostalCode,
    radiusKm: 25,
    species: "cat",
    foundSince: SINCE,
    page,
  });
  for (const report of result.reports) {
    if (report.status === "open" && report.distanceKm <= MAX_KM && report.foundOn.slice(0, 10) >= SINCE) {
      nearby.set(report.id, report);
    }
  }
  page = result.nextPage;
}

// Coat, sex and chip number are only in the full reports.
const summaries = [...nearby.values()].sort((a, b) => a.distanceKm - b.distanceKm);
const matches = [];
const chipMatchesWithOtherDescription = [];
const couldNotOpen = [];

for (let i = 0; i < summaries.length; i += PARALLEL) {
  const batch = summaries.slice(i, i + PARALLEL);
  const results = await Promise.allSettled(
    batch.map((summary) => tools.getFoundReport({ reportId: summary.id }))
  );
  results.forEach((result, index) => {
    const summary = batch[index];
    if (result.status === "rejected") {
      couldNotOpen.push({
        reportId: summary.id,
        foundOn: summary.foundOn,
        foundAt: summary.foundAt,
        distanceKm: summary.distanceKm,
        error: String((result.reason && result.reason.message) || result.reason),
      });
      return;
    }

    const report = result.value;
    if (report.status !== "open") return;
    const chip = digits(report.chipNumber);
    const isMisosChip = chip !== "" && chip === misoChip;
    if (chip !== "" && !isMisosChip) return;

    const entry = {
      reportId: report.id,
      foundOn: report.foundOn,
      foundAt: report.foundAt,
      distanceKm: summary.distanceKm,
      phone: report.contact.phone,
      contactName: report.contact.name,
      sex: report.sex,
      coat: report.coat,
      chip: isMisosChip ? "MISO'S CHIP NUMBER" : "none found or not checked yet",
      description: report.description,
      photoUrls: report.photoUrls,
    };
    if (report.coat === "grey_tabby" && (report.sex === "female" || report.sex === "unknown")) {
      matches.push(entry);
    } else if (isMisosChip) {
      // Somebody may have noted the wrong coat or sex, but the chip number is hers.
      chipMatchesWithOtherDescription.push(entry);
    }
  });
}

return {
  miso: {
    sex: miso.sex,
    coat: miso.coat,
    markings: miso.markings,
    chipNumber: miso.chipNumber,
    homePostalCode: miso.homePostalCode,
  },
  openCatReportsWithin15Km: summaries.length,
  matches,
  chipMatchesWithOtherDescription,
  couldNotOpen,
};
