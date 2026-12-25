const firstStart = "2026-05-11"; // a Monday
const lastDay = "2026-07-31";
const slotDays = 14;

const addDays = (day, count) =>
  new Date(Date.parse(`${day}T00:00:00Z`) + count * 86400000).toISOString().slice(0, 10);

const { placements } = await tools.listPlacements({ site: "de" });
const heroes = placements
  .filter((placement) => placement.page === "/" && placement.format === "hero")
  .sort((a, b) => b.widthPx * b.heightPx - a.widthPx * a.heightPx);

if (heroes.length === 0) {
  return { problem: "No hero placement on the German homepage", germanPlacements: placements };
}

const [hero, ...otherHomepageHeroes] = heroes;
const { bookings } = await tools.listBookings({ placementId: hero.id, from: firstStart, to: lastDay });
const taken = bookings.filter((booking) => booking.status !== "cancelled");

let earliestSlot = null;
const blockedSlots = [];
for (let start = firstStart; addDays(start, slotDays - 1) <= lastDay; start = addDays(start, 7)) {
  const end = addDays(start, slotDays - 1);
  const blockers = taken.filter((booking) => booking.startDate <= end && booking.endDate >= start);
  if (blockers.length === 0) {
    earliestSlot = { start, end };
    break;
  }
  blockedSlots.push({ start, end, blockedBy: blockers.map((booking) => booking.id) });
}

return {
  placement: hero,
  otherHomepageHeroes,
  earliestSlot,
  blockedSlots,
  bookings: taken.map(({ id, campaign, bookedBy, startDate, endDate, status, note }) => ({
    id,
    campaign,
    bookedBy,
    startDate,
    endDate,
    status,
    note,
  })),
};
