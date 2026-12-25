const PEOPLE = 11;
const day = (date) => date.slice(0, 10);

const { tours } = await tools.listTours({ year: 2026 });
const inJuly = tours.filter((tour) => day(tour.startDate) <= "2026-07-31" && day(tour.endDate) >= "2026-07-01");
let matches = inJuly.filter((tour) => tour.title.trim().toLowerCase() === "summer hut tour");
if (matches.length === 0) matches = inJuly.filter((tour) => /summer\s+hut\s+tour/i.test(tour.title));
if (matches.length !== 1) {
  return {
    problem: matches.length === 0 ? "No Summer Hut Tour found in July" : "Several tours match Summer Hut Tour in July",
    tours: (matches.length === 0 ? tours : matches).map(({ title, startDate, endDate, leader }) => ({
      title,
      startDate,
      endDate,
      leader,
    })),
  };
}
const tour = matches[0];

const { stages } = await tools.getTourPlan({ tourId: tour.id });
const nights = stages
  .filter((stage) => stage.overnightHutId)
  .map((stage) => ({ night: day(stage.date), hutId: stage.overnightHutId }))
  .sort((a, b) => a.night.localeCompare(b.night));
if (nights.length === 0) return { problem: "The plan of the tour has no nights in huts", tour: tour.title };

const { reservations } = await tools.listHutReservations({
  from: nights[0].night,
  to: nights[nights.length - 1].night,
});
const ours = reservations.filter((reservation) => reservation.tourId === tour.id);

const short = nights
  .map(({ night, hutId }) => {
    const sameNight = ours.filter((reservation) => day(reservation.night) === night);
    const beds = (status) =>
      sameNight
        .filter((reservation) => reservation.hutId === hutId && reservation.status === status)
        .reduce((sum, reservation) => sum + reservation.beds, 0);
    const confirmed = beds("confirmed");
    return {
      night,
      hutId,
      bedsConfirmed: confirmed,
      bedsMissing: Math.max(0, PEOPLE - confirmed),
      bedsRequestedNoAnswerYet: beds("requested"),
      bedsDeclined: beds("declined"),
      // Beds confirmed for this night in a hut that is not the one in the plan.
      bedsConfirmedInAnotherHut: sameNight
        .filter((reservation) => reservation.hutId !== hutId && reservation.status === "confirmed")
        .reduce((sum, reservation) => sum + reservation.beds, 0),
    };
  })
  .filter((entry) => entry.bedsMissing > 0);

const huts = new Map(
  await Promise.all(
    [...new Set(short.map((entry) => entry.hutId))].map(async (hutId) => [hutId, await tools.getHut({ hutId })]),
  ),
);

return {
  tour: { title: tour.title, startDate: tour.startDate, endDate: tour.endDate, registered: tour.registered },
  people: PEOPLE,
  nightsInHuts: nights.length,
  nightsShortOfBeds: short.map(({ hutId, ...entry }) => ({
    ...entry,
    hut: huts.get(hutId).name,
    phone: huts.get(hutId).phone,
    warden: huts.get(hutId).warden,
  })),
};
