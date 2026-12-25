const strikeDay = "2026-02-18";

// One day extra on both sides, for overnight flights at the edge of a trip; the flights themselves are checked below.
const { trips } = await tools.listTrips({ from: "2026-02-17", to: "2026-02-19" });

// Times are local to the airport, so the date part is the day in Lisbon.
const affected = trips
  .filter((trip) => trip.status === "booked")
  .flatMap((trip) =>
    trip.segments
      .filter(
        (segment) =>
          segment.type === "flight" &&
          ((segment.from === "LIS" && segment.departsAt.slice(0, 10) === strikeDay) ||
            (segment.to === "LIS" && segment.arrivesAt.slice(0, 10) === strikeDay)),
      )
      .map((flight) => ({ travellerId: trip.travellerId, flight })),
  )
  .sort((a, b) => Date.parse(a.flight.departsAt) - Date.parse(b.flight.departsAt));

const travellerIds = [...new Set(affected.map((entry) => entry.travellerId))];
const travellers = new Map(
  await Promise.all(
    travellerIds.map(async (travellerId) => {
      try {
        return [travellerId, await tools.getTraveller({ travellerId })];
      } catch (error) {
        return [travellerId, { fullName: null, mobile: null, email: null, profileError: error.message }];
      }
    }),
  ),
);

return {
  peopleAffected: travellerIds.length,
  flights: affected.map(({ travellerId, flight }) => {
    const traveller = travellers.get(travellerId);
    return {
      name: traveller.fullName,
      mobile: traveller.mobile,
      // Another way to reach people who have no mobile number on file.
      ...(traveller.mobile === null && { email: traveller.email }),
      ...(traveller.profileError && { travellerId, profileError: traveller.profileError }),
      flightNumber: flight.flightNumber,
      route: `${flight.from} → ${flight.to}`,
      departsAtLocalTime: flight.departsAt,
    };
  }),
};
