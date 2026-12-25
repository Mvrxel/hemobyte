async function autumnDepartures() {
  const departures = [];
  let page = 1;
  while (page) {
    const result = await tools.listDepartures({ from: "2026-09-01", to: "2026-11-30", page });
    departures.push(...result.departures);
    page = result.nextPage;
  }
  return departures;
}

const [{ tours }, departures] = await Promise.all([tools.listTours({}), autumnDepartures()]);

const stats = new Map(
  tours.map((tour) => [
    tour.id,
    { tour: tour.name, archived: tour.archived, departures: 0, guests: 0, countedFromBookings: 0 },
  ]),
);

for (const departure of departures) {
  if (departure.status !== "completed") continue;
  if (!stats.has(departure.tourId)) {
    stats.set(departure.tourId, {
      tour: `Unknown tour ${departure.tourId}`,
      archived: false,
      departures: 0,
      guests: 0,
      countedFromBookings: 0,
    });
  }
  const row = stats.get(departure.tourId);
  row.departures += 1;
  // 0 checked-in guests is a real count, only null means that nobody did the check-in.
  row.guests += departure.checkedInGuests ?? departure.bookedGuests;
  if (departure.checkedInGuests === null) row.countedFromBookings += 1;
}

const average = (row) => (row.departures > 0 ? row.guests / row.departures : -1);

const table = [...stats.values()]
  // Archived tours only matter if they still ran this autumn.
  .filter((row) => row.departures > 0 || !row.archived)
  .sort((a, b) => average(b) - average(a) || b.guests - a.guests || a.tour.localeCompare(b.tour))
  .map((row) => ({
    ...row,
    averagePerDeparture: row.departures > 0 ? average(row).toFixed(1) : null,
  }));

return {
  table,
  cancelledDepartures: departures.filter((d) => d.status === "cancelled").length,
  // In the past but never marked as completed or cancelled, so not in the table.
  stillMarkedScheduled: departures
    .filter((d) => d.status === "scheduled")
    .map((d) => ({
      tour: stats.get(d.tourId)?.tour ?? d.tourId,
      startsAt: d.startsAt,
      guide: d.guide,
      bookedGuests: d.bookedGuests,
    })),
};
