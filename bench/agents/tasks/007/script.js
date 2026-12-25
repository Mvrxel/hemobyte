const from = "2026-03-02";
const to = "2026-03-15";

const caregivers = await tools.listCaregivers({});
const named = caregivers.filter((c) => /\bmarisol\b/i.test(c.name));
const active = named.filter((c) => c.active);
const candidates = active.length > 0 ? active : named;
if (candidates.length !== 1) {
  return {
    problem: candidates.length === 0 ? "No caregiver called Marisol" : "More than one caregiver called Marisol",
    caregivers: (candidates.length === 0 ? caregivers : candidates).map((c) => ({
      name: c.name,
      role: c.role,
      hourlyRate: c.hourlyRate,
      active: c.active,
    })),
  };
}
const marisol = candidates[0];

const [entries, trips, payments] = await Promise.all([
  tools.listTimeEntries({ caregiverId: marisol.id, from, to }),
  tools.listTrips({ caregiverId: marisol.id, from, to }),
  tools.listPayments({ caregiverId: marisol.id }),
]);

const minutesOfDay = (time) => {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
};
// Amounts are kept in whole cents; the tiny addition keeps exact half cents from rounding down.
const roundCents = (cents) => Math.round(cents + 1e-6);
const dollars = (cents) => cents / 100;
const hours = (minutes) => Math.round((minutes / 60) * 100) / 100;

const finished = entries.filter((e) => e.clockOut !== null);
const stillClockedIn = entries.filter((e) => e.clockOut === null);

const weeks = [
  { from: "2026-03-02", to: "2026-03-08" },
  { from: "2026-03-09", to: "2026-03-15" },
].map((week) => {
  const worked = finished
    .filter((e) => e.date >= week.from && e.date <= week.to)
    .reduce((sum, e) => sum + minutesOfDay(e.clockOut) - minutesOfDay(e.clockIn) - e.unpaidBreakMinutes, 0);
  const regular = Math.min(worked, 40 * 60);
  const overtime = worked - regular;
  const centsPerMinute = (marisol.hourlyRate * 100) / 60;
  return {
    ...week,
    worked,
    regular,
    overtime,
    regularCents: roundCents(regular * centsPerMinute),
    overtimeCents: roundCents(overtime * centsPerMinute * 1.5),
  };
});
const wagesCents = weeks.reduce((sum, w) => sum + w.regularCents + w.overtimeCents, 0);

const ownCarTrips = trips.filter((t) => t.car === "own");
const ownCarMiles = ownCarTrips.reduce((sum, t) => sum + t.miles, 0);
const mileageCents = roundCents(ownCarMiles * 70);

const openAdvances = payments.filter((p) => p.type === "advance" && p.settled === false);
const advanceCents = roundCents(openAdvances.reduce((sum, p) => sum + p.amount * 100, 0));

return {
  caregiver: marisol.name,
  hourlyRate: marisol.hourlyRate,
  transfer: dollars(wagesCents + mileageCents - advanceCents),
  wages: dollars(wagesCents),
  weeks: weeks.map((w) => ({
    from: w.from,
    to: w.to,
    hoursWorked: hours(w.worked),
    regularHours: hours(w.regular),
    regularPay: dollars(w.regularCents),
    overtimeHours: hours(w.overtime),
    overtimePay: dollars(w.overtimeCents),
  })),
  mileage: {
    miles: Math.round(ownCarMiles * 100) / 100,
    amount: dollars(mileageCents),
    trips: ownCarTrips.map((t) => ({ date: t.date, purpose: t.purpose, miles: t.miles })),
  },
  advancesTakenOff: {
    amount: dollars(advanceCents),
    advances: openAdvances.map((p) => ({ date: p.date, amount: p.amount, memo: p.memo })),
  },
  // Not in the total: these have no end time yet.
  entriesWithoutClockOut: stillClockedIn.map((e) => ({ date: e.date, clockIn: e.clockIn, note: e.note })),
  // Not taken off: shown in case part of these two weeks was already paid.
  wagesPaidSinceMarch2: payments
    .filter((p) => p.type === "wages" && p.date >= from)
    .map((p) => ({ date: p.date, amount: p.amount, memo: p.memo })),
};
