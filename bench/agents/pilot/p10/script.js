const date = "2026-05-09";
// Keeps the matches if there are any, otherwise the whole list.
const narrow = (list, test) => {
  const hits = list.filter(test);
  return hits.length ? hits : list;
};

const departures = await tools.searchTrips({ departsFrom: date, departsTo: date });
let trips = departures.filter((t) => /madeira/i.test(`${t.name} ${t.destination}`));
trips = narrow(trips, (t) => /walk|hik|trek|levada/i.test(t.name));
trips = narrow(trips, (t) => /\brui\b/i.test(t.guideName ?? ""));
if (trips.length !== 1) {
  return { problem: "Could not tell which trip is meant", candidates: trips.length ? trips : departures };
}
const trip = trips[0];
const bookings = await tools.listBookings({ tripId: trip.id });
const passengers = bookings.filter((b) => b.status === "confirmed").flatMap((b) => b.passengers);

const capitalize = (text) =>
  text
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase()
    .replace(/(^|[\s'’-])(\p{L})/gu, (_, before, letter) => before + letter.toUpperCase())
    .replace(/(^|[\s-])Mc(\p{L})/gu, (_, before, letter) => `${before}Mc${letter.toUpperCase()}`);
const parseName = (ticketName) => {
  const [last, first = ""] = ticketName.split("/");
  const lastName = capitalize(last).replace(/\b(Van|Von|Der|Den|De)(?= )/g, (word) => word.toLowerCase());
  const firstName = capitalize(` ${first.trim()}`.replace(/(\s+(MR|MRS|MS|MISS|MSTR|DR)\.?)+$/i, ""));
  return { firstName, lastName };
};

// Returns the number with its country code, or null if it does not look like a complete number.
const internationalPhone = (phone) => {
  const compact = phone.replace(/\(\s*0\s*\)/g, "").replace(/[^\d+]/g, "");
  let digits;
  if (compact.startsWith("+")) digits = compact.slice(1);
  else if (compact.startsWith("00")) digits = compact.slice(2);
  else if (/^44\d{10}$/.test(compact)) digits = compact;
  else digits = `44${compact.replace(/^0/, "")}`;

  if (digits.startsWith("44")) {
    const national = digits.slice(2).replace(/^0/, "");
    if (!/^\d{9,10}$/.test(national)) return null;
    return /^7\d{9}$/.test(national)
      ? `+44 ${national.slice(0, 4)} ${national.slice(4)}`
      : `+44 ${national}`;
  }
  return /^[1-9]\d{7,14}$/.test(digits) ? `+${digits}` : null;
};

// Answers such as "none" or "no allergies" say that there is nothing to tell.
const nothingSpecial =
  /^(-+|n\/?a|nope|nothing|not applicable|(no|none|nil)( (special|known|particular))?( (dietary|food|diet))?( (needs?|requirements?|restrictions?|allerg(y|ies)|preferences?))?)[.!]?$/i;

const checkPhone = [];
const people = passengers.map((p) => {
  const { firstName, lastName } = parseName(p.ticketName);
  const name = `${firstName} ${lastName}`.trim();
  const typed = p.phone?.trim();
  let phone = "no phone number";
  if (typed) {
    phone = internationalPhone(typed);
    if (!phone) {
      phone = typed;
      checkPhone.push({ name, phone: typed });
    }
  }
  const diet = (p.dietaryNeeds ?? "").trim().replace(/\s+/g, " ");
  const parts = [name, phone];
  if (diet && !nothingSpecial.test(diet)) parts.push(`dietary needs: ${diet}`);
  return { firstName, lastName, line: parts.join(" – ") };
});
people.sort(
  (a, b) =>
    a.lastName.localeCompare(b.lastName, "en", { sensitivity: "base" }) ||
    a.firstName.localeCompare(b.firstName, "en", { sensitivity: "base" }),
);

return {
  trip: { name: trip.name, departureDate: trip.departureDate, returnDate: trip.returnDate, guide: trip.guideName },
  message: [
    `${trip.name}, 9 May: ${people.length} ${people.length === 1 ? "person" : "people"}`,
    "",
    ...people.map((p) => p.line),
  ].join("\n"),
  phoneNumbersToCheck: checkPhone,
};
