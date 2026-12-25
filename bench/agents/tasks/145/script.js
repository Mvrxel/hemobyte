const YEAR_START = "2025-01-01";
const NEXT_YEAR_START = "2026-01-01";
const DAY_MS = 24 * 60 * 60 * 1000;

// The list goes by check-in, so start well before 2025 to catch stays that run over New Year.
const { stays } = await tools.listHotelStays({ checkInFrom: "2024-07-01", checkInTo: "2025-12-31" });

// Counts only the nights that lie in 2025.
function nightsIn2025(stay) {
  const from = stay.checkIn > YEAR_START ? stay.checkIn : YEAR_START;
  const to = stay.checkOut < NEXT_YEAR_START ? stay.checkOut : NEXT_YEAR_START;
  return Math.max(0, Math.round((Date.parse(to) - Date.parse(from)) / DAY_MS));
}

// Brussels, Brussel, Bruxelles, Brüssel
const brusselsStays = stays
  .filter((s) => s.status === "completed" && /br(u|ü|ue)(ss|x)el/i.test(s.hotel.city))
  .map((s) => ({ hotel: s.hotel, nights: nightsIn2025(s) }))
  .filter((s) => s.nights > 0);

let totalNights = 0;
let agreementNights = 0;
const withoutAgreement = new Map();
for (const { hotel, nights } of brusselsStays) {
  totalNights += nights;
  if (hotel.agreementId !== null) {
    agreementNights += nights;
    continue;
  }
  const entry = withoutAgreement.get(hotel.id) ?? { hotel: hotel.name, nights: 0, stays: 0 };
  entry.nights += nights;
  entry.stays += 1;
  withoutAgreement.set(hotel.id, entry);
}

const ranking = [...withoutAgreement.values()].sort((a, b) => b.nights - a.nights || a.hotel.localeCompare(b.hotel));
const topThree = ranking.slice(0, 3);

return {
  totalNights,
  agreementNights,
  nightsWithoutAgreement: totalNights - agreementNights,
  agreementPercent: totalNights > 0 ? Math.round((agreementNights / totalNights) * 1000) / 10 : null,
  topThreeWithoutAgreement: topThree,
  tiedWithThirdPlace: topThree.length === 3 ? ranking.slice(3).filter((h) => h.nights === topThree[2].nights) : [],
  cityNames: [...new Set(brusselsStays.map((s) => s.hotel.city))],
};
