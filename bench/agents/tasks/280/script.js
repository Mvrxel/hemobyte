const booking = await tools.getFlightBooking({ reference: "K7QX2M", lastName: "Reiter" });

// Difference between local time and UTC in a time zone at a given moment, in milliseconds.
function zoneOffset(utcMs, timeZone) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone,
      hourCycle: "h23",
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "numeric",
      minute: "numeric",
      second: "numeric",
    })
      .formatToParts(new Date(utcMs))
      .map((part) => [part.type, Number(part.value)]),
  );
  return Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second) - utcMs;
}

// Turns the local time at an airport into a moment in UTC. The second pass gets days with a clock change right.
function toUtc(local, timeZone) {
  const wallClock = Date.parse(`${local}Z`);
  const firstGuess = wallClock - zoneOffset(wallClock, timeZone);
  return wallClock - zoneOffset(firstGuess, timeZone);
}

const minutesBetween = (start, end) => Math.round((end - start) / 60000);
const asText = (minutes) => {
  const absolute = Math.abs(minutes);
  return `${minutes < 0 ? "-" : ""}${Math.floor(absolute / 60)} h ${String(absolute % 60).padStart(2, "0")} min`;
};
const airport = (a) => `${a.city}, ${a.name} (${a.code})`;

const journeys = booking.journeys.map((journey) => {
  const flights = journey.segments.map((segment) => ({
    ...segment,
    departsUtc: toUtc(segment.departsAt, segment.from.timeZone),
    arrivesUtc: toUtc(segment.arrivesAt, segment.to.timeZone),
  }));

  const stops = flights.slice(1).map((next, index) => {
    const previous = flights[index];
    const minutes = minutesBetween(previous.arrivesUtc, next.departsUtc);
    return {
      airport: airport(previous.to),
      arrivesLocal: previous.arrivesAt,
      arrivingFlight: previous.flightNumber,
      arrivalTerminal: previous.arrivalTerminal,
      departsLocal: next.departsAt,
      departingFlight: next.flightNumber,
      departureTerminal: next.departureTerminal,
      timeToChange: asText(minutes),
      minutes,
      lessThan90Minutes: minutes < 90,
      ...(previous.to.code !== next.from.code && { mustChangeAirportTo: airport(next.from) }),
      ...(previous.flightNumber === next.flightNumber && { sameFlightNumberContinues: true }),
    };
  });

  const totalMinutes = minutesBetween(flights[0].departsUtc, flights[flights.length - 1].arrivesUtc);
  return {
    direction: journey.direction,
    totalTime: asText(totalMinutes),
    totalMinutes,
    stops,
    flights: flights.map((flight) => ({
      flight: flight.flightNumber,
      operatedBy: flight.operatedBy,
      from: airport(flight.from),
      departsLocal: flight.departsAt,
      to: airport(flight.to),
      arrivesLocal: flight.arrivesAt,
      flyingTime: asText(minutesBetween(flight.departsUtc, flight.arrivesUtc)),
    })),
  };
});

return {
  reference: booking.reference,
  status: booking.status,
  passengers: booking.passengers.map((p) => ({
    name: `${p.firstName} ${p.lastName}`,
    assistanceAlreadyBooked: p.specialAssistance,
  })),
  journeys,
  stopsUnder90Minutes: journeys.flatMap((journey) =>
    journey.stops
      .filter((stop) => stop.lessThan90Minutes)
      .map((stop) => ({
        direction: journey.direction,
        airport: stop.airport,
        timeToChange: stop.timeToChange,
        arrivingFlight: stop.arrivingFlight,
        departingFlight: stop.departingFlight,
      })),
  ),
};
