const DEPARTURE = "2026-04-09";

const GERMAN = { ä: "ae", ö: "oe", ü: "ue", ß: "ss" };
// Letters that Unicode does not split into a plain letter and an accent.
const UNSPLITTABLE = { ø: "o", ł: "l", đ: "d", ð: "d", ħ: "h", ŧ: "t", ı: "i", æ: "ae", œ: "oe", þ: "th" };

function toAirlineName(name) {
  return name
    .normalize("NFC")
    .toLowerCase()
    .replace(/[äöüß]/g, (c) => GERMAN[c])
    .normalize("NFD")
    .replace(/[øłđðħŧıæœþ]/g, (c) => UNSPLITTABLE[c])
    .replace(/[^\p{L}]/gu, "") // accents, spaces, hyphens, apostrophes
    .toUpperCase();
}

const compare = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

const { tours } = await tools.listGroupTours({ departureFrom: DEPARTURE, departureTo: DEPARTURE });
const matches = tours.filter((t) => /andalu[sc]/i.test(t.name) && t.status !== "cancelled");
if (matches.length === 0) {
  return {
    error: `No Andalusia tour found that leaves on ${DEPARTURE}`,
    toursOnThatDay: tours.map((t) => ({ name: t.name, status: t.status })),
  };
}

// Normally one tour. If several match, each gets its own list.
return await Promise.all(
  matches.map(async (tour) => {
    const { participants } = await tools.listParticipants({ tourId: tour.id });
    const travellers = participants
      .filter((p) => p.status !== "cancelled")
      .map((p) => ({
        lastName: toAirlineName(p.lastName),
        firstNames: toAirlineName(p.firstNames),
        title: p.title.toUpperCase(),
      }))
      .sort((a, b) => compare(a.lastName, b.lastName) || compare(a.firstNames, b.firstNames));
    const lines = travellers.map((t) => `${t.lastName}/${t.firstNames} ${t.title}`);

    return {
      tour: tour.name,
      departureDate: tour.departureDate,
      airline: tour.airline,
      flightNumber: tour.flightNumber,
      count: lines.length,
      cancelledLeftOut: participants.length - travellers.length,
      nameList: lines.join("\n"),
      // Lines that still have a letter outside A-Z or an empty name
      checkByHand: lines.filter((line) => !/^[A-Z]+\/[A-Z]+ [A-Z]+$/.test(line)),
    };
  })
);
