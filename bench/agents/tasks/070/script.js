const bookings = [];
let page;
do {
  const res = await tools.listBookings({
    departFrom: "2026-01-14",
    departTo: "2026-03-31",
    status: "confirmed",
    ...(page ? { page } : {}),
  });
  bookings.push(...res.bookings);
  page = res.nextPage;
} while (page);

// Adds calendar months; 31 August + 6 months is the last day of February.
const addMonths = (isoDate, count) => {
  const [year, month, day] = isoDate.slice(0, 10).split("-").map(Number);
  const lastDay = new Date(Date.UTC(year, month - 1 + count + 1, 0)).getUTCDate();
  return new Date(Date.UTC(year, month - 1 + count, Math.min(day, lastDay))).toISOString().slice(0, 10);
};

const attempt = async (promise) => {
  try {
    return { value: await promise };
  } catch (error) {
    return { error: String(error?.message ?? error) };
  }
};

const travellers = new Map();
const travellerIds = [...new Set(bookings.flatMap((b) => [b.leadTravellerId, ...b.travellerIds]))];
await Promise.all(
  travellerIds.map(async (travellerId) => {
    travellers.set(travellerId, await attempt(tools.getTraveller({ travellerId })));
  }),
);

const trips = bookings.flatMap((booking) =>
  [...new Set([booking.leadTravellerId, ...booking.travellerIds])].map((travellerId) => ({
    booking,
    travellerId,
    ...travellers.get(travellerId),
  })),
);

const rules = new Map();
const ruleKey = (booking, traveller) => `${booking.destination.countryCode}|${traveller.nationality}`;
const ruleInputs = new Map();
for (const { booking, value: traveller } of trips) {
  if (!traveller) continue;
  ruleInputs.set(ruleKey(booking, traveller), {
    countryCode: booking.destination.countryCode,
    nationality: traveller.nationality,
  });
}
await Promise.all(
  [...ruleInputs].map(async ([key, input]) => {
    rules.set(key, await attempt(tools.getEntryRules(input)));
  }),
);

const problems = [];
const couldNotCheck = [];
for (const { booking, travellerId, value: traveller, error } of trips) {
  const trip = {
    booking: booking.reference,
    destination: `${booking.destination.city}, ${booking.destination.country}`,
    departureDate: booking.departureDate,
  };
  if (!traveller) {
    couldNotCheck.push({ ...trip, travellerId, reason: `client file not available: ${error}` });
    continue;
  }

  const name = `${traveller.firstName} ${traveller.lastName}`;
  const { value: rule, error: ruleError } = rules.get(ruleKey(booking, traveller));
  const mustBeValidUntil = rule
    ? addMonths(rule.countedFrom === "arrival" ? booking.arrivalDate : booking.returnDate, rule.passportValidityMonths)
    : null;

  if (!traveller.passport) {
    problems.push({
      name,
      ...trip,
      problem: "no passport on file",
      passportExpires: null,
      mustBeValidUntil,
      ...(rule ? {} : { note: `entry rules not available: ${ruleError}` }),
    });
  } else if (!rule) {
    couldNotCheck.push({
      name,
      ...trip,
      nationality: traveller.nationality,
      passportExpires: traveller.passport.expiresOn,
      reason: `entry rules not available: ${ruleError}`,
    });
  } else if (traveller.passport.expiresOn.slice(0, 10) < mustBeValidUntil) {
    problems.push({
      name,
      ...trip,
      problem: "passport expires too early",
      passportExpires: traveller.passport.expiresOn,
      mustBeValidUntil,
    });
  }
}

const byDeparture = (a, b) => a.departureDate.localeCompare(b.departureDate) || a.booking.localeCompare(b.booking);
problems.sort(byDeparture);
couldNotCheck.sort(byDeparture);

return {
  bookingsChecked: bookings.length,
  travellersChecked: travellerIds.length,
  problems,
  couldNotCheck,
};
