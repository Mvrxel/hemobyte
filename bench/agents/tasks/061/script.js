const today = "2026-03-24";
const lastTestDay = "2026-05-18"; // the day before the release on 19 May

const [{ holidays }, { timeOff }] = await Promise.all([
  tools.listPublicHolidays({ country: "DE", year: 2026 }),
  tools.listTimeOff({ from: today, to: lastTestDay }),
]);

const holidayNames = new Map(
  holidays.filter((h) => h.regions === null || h.regions.includes("DE-BY")).map((h) => [h.date, h.name]),
);

const toDate = (day) => new Date(`${day}T00:00:00Z`);
const dayBefore = (day) => {
  const date = toDate(day);
  date.setUTCDate(date.getUTCDate() - 1);
  return date.toISOString().slice(0, 10);
};
const format = (day) =>
  toDate(day).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });

// Goes back from `lastDay` until the person has had `needed` working days. Null if that would be before today.
function latestStart(lastDay, needed, absences) {
  const workingDays = [];
  const skipped = [];
  for (let day = lastDay; day >= today; day = dayBefore(day)) {
    const weekday = toDate(day).getUTCDay();
    if (weekday === 0 || weekday === 6) continue;
    const absence = absences.find((a) => a.from <= day && day <= a.to);
    if (holidayNames.has(day)) {
      skipped.unshift({ day, reason: holidayNames.get(day) });
    } else if (absence) {
      skipped.unshift({ day, reason: `${absence.kind}, ${absence.status}` });
    } else {
      workingDays.unshift(day);
      if (workingDays.length === needed) return { start: day, startText: format(day), workingDays, skipped };
    }
  }
  return null;
}

// People without any time off in this period are not in the list.
function peopleNamed(firstName) {
  const people = new Map();
  for (const { person } of timeOff) {
    if (person.name.trim().split(/\s+/)[0].toLowerCase() === firstName.toLowerCase()) people.set(person.id, person);
  }
  return people.size > 0 ? [...people.values()] : [{ id: null, name: firstName }];
}

function plan(marta, jonas, statuses) {
  const absencesOf = (person) => timeOff.filter((t) => t.person.id === person.id && statuses.includes(t.status));
  const testing = latestStart(lastTestDay, 8, absencesOf(marta));
  const translations = testing && latestStart(dayBefore(testing.start), 5, absencesOf(jonas));
  return { martaTesting: testing, jonasTranslations: translations };
}

const plans = [];
for (const marta of peopleNamed("Marta")) {
  for (const jonas of peopleNamed("Jonas")) {
    const pending = timeOff.filter(
      (t) => t.status === "pending" && (t.person.id === marta.id || t.person.id === jonas.id),
    );
    plans.push({
      marta: marta.name,
      jonas: jonas.name,
      withApprovedTimeOff: plan(marta, jonas, ["approved"]),
      pendingRequests: pending.map((t) => ({ person: t.person.name, kind: t.kind, from: t.from, to: t.to })),
      ifPendingIsApprovedToo: pending.length > 0 ? plan(marta, jonas, ["approved", "pending"]) : "no pending requests",
    });
  }
}

return {
  plans,
  note: "null instead of a start means that there are not enough working days left from today on. More than one plan means that several people have the same first name.",
};
