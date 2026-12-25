const DAY = 24 * 60 * 60 * 1000;
const today = "2026-03-26";
const readyBy = "2026-05-22";
const iso = (time) => new Date(time).toISOString().slice(0, 10);
const longDate = (date) =>
  new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

function addMonths(date, months) {
  const [year, month, day] = date.split("-").map(Number);
  const daysInTargetMonth = new Date(Date.UTC(year, month + months, 0)).getUTCDate();
  return iso(Date.UTC(year, month - 1 + months, Math.min(day, daysInTargetMonth)));
}

const [trip, { holidays }] = await Promise.all([
  tools.getTrip({ tripId: "DR-2026-017" }),
  tools.listPublicHolidays({ state: "BY", year: 2026 }),
]);

// The passport is ready on the 20th working day after the application, so the last day to apply
// is the 21st working day counted back from the day on which it has to be ready.
const holidayDates = new Set(holidays.map((h) => h.date));
const isWorkingDay = (time) => {
  const weekday = new Date(time).getUTCDay();
  return weekday !== 0 && weekday !== 6 && !holidayDates.has(iso(time));
};
let time = Date.parse(readyBy);
let workingDays = isWorkingDay(time) ? 1 : 0;
while (workingDays < 21) {
  time -= DAY;
  if (isWorkingDay(time)) workingDays += 1;
}
const applyBy = iso(time);
const applyByWeekday = new Date(time).toLocaleDateString("en-GB", { weekday: "long", timeZone: "UTC" });

const validUntilAtLeast = addMonths(trip.endDate, 6);

// Look up all passports before the first email goes out.
const confirmed = trip.participants.filter((p) => p.response === "confirmed");
const checked = await Promise.all(
  confirmed.map(async (person) => {
    const { documents } = await tools.listTravelDocuments({ personId: person.personId });
    const passports = documents
      .filter((d) => d.type === "passport")
      .sort((a, b) => b.expiresOn.localeCompare(a.expiresOn));
    return { person, passport: passports[0] ?? null };
  })
);

const emailed = [];
const failed = [];
for (const { person, passport } of checked) {
  if (!passport || passport.expiresOn >= validUntilAtLeast) continue;
  const verb = passport.expiresOn < today ? "expired" : "expires";
  const entry = { name: person.name, email: person.email, passportExpiresOn: passport.expiresOn };
  try {
    await tools.sendEmail({
      to: person.email,
      subject: "Delegation to Jakarta and Hanoi: please apply for a new passport",
      body: `Dear ${person.name},

You have confirmed that you are taking part in the delegation to Jakarta and Hanoi (${trip.id}). We return on ${longDate(trip.endDate)}, and every passport must still be valid six months after that, until ${longDate(validUntilAtLeast)} at least.

The passport that you have registered with us (number ending in ${passport.numberEnding}) ${verb} on ${longDate(passport.expiresOn)}, so you need a new one for this trip.

Please apply for it by ${applyByWeekday}, ${longDate(applyBy)} at the latest. A new passport takes 20 working days, and it has to be ready by ${longDate(readyBy)}.

If you already have a newer passport, please send us its details.

Kind regards
Protocol Office`,
    });
    emailed.push(entry);
  } catch (error) {
    failed.push({ ...entry, error: error.message });
  }
}

return {
  trip: { id: trip.id, title: trip.title, returnDate: trip.endDate },
  passportsMustBeValidUntil: validUntilAtLeast,
  lastDayToApply: applyBy,
  confirmedParticipants: confirmed.length,
  emailed,
  failed,
  confirmedWithoutRegisteredPassport: checked
    .filter((c) => !c.passport)
    .map((c) => ({ name: c.person.name, email: c.person.email })),
};
