// Montreal is on daylight saving time (UTC-4) during the whole period.
const MONTREAL_OFFSET_MS = -4 * 60 * 60 * 1000;
const NOW = Date.parse("2026-05-08T19:45:00Z");
const BACK = Date.parse("2026-05-11T09:00:00-04:00");
const END_OF_MONDAY = Date.parse("2026-05-12T00:00:00-04:00");

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
function montrealTime(ms) {
  const local = new Date(ms + MONTREAL_OFFSET_MS);
  const iso = local.toISOString();
  return `${WEEKDAYS[local.getUTCDay()]} ${iso.slice(0, 10)} ${iso.slice(11, 16)}`;
}

const { reservations } = await tools.listReservations({});
const onHold = reservations.filter((r) => r.status === "on_hold");

const withDeadline = onHold
  .filter((r) => r.ticketingDeadline !== null)
  .map((r) => ({ reservation: r, deadline: Date.parse(r.ticketingDeadline) }))
  .sort((a, b) => a.deadline - b.deadline);

const present = ({ reservation, deadline }) => ({
  locator: reservation.locator,
  traveller: reservation.travellerName,
  deadlineMontreal: montrealTime(deadline),
  airline: reservation.airline,
  routing: reservation.routing,
  firstDeparture: reservation.firstDeparture,
  fareCad: reservation.fare,
});

return {
  lapsingBeforeMonday9am: withDeadline
    .filter((r) => r.deadline > NOW && r.deadline < BACK)
    .map(present),
  // Still marked as on hold although the deadline is over.
  deadlineAlreadyPassed: withDeadline.filter((r) => r.deadline <= NOW).map(present),
  laterOnMonday: withDeadline
    .filter((r) => r.deadline >= BACK && r.deadline < END_OF_MONDAY)
    .map(present),
  onHoldWithoutDeadline: onHold
    .filter((r) => r.ticketingDeadline === null)
    .map((r) => ({ locator: r.locator, traveller: r.travellerName })),
};
