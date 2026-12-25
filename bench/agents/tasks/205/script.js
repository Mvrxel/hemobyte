const eventId = "EV-2026-044";

const loadConfirmed = async () => {
  const all = [];
  let page = 1;
  while (page !== null) {
    const result = await tools.listRegistrations({ eventId, status: "confirmed", page });
    all.push(...result.registrations);
    page = result.nextPage;
  }
  return all;
};

const [confirmed, block] = await Promise.all([loadConfirmed(), tools.getRoomBlock({ eventId })]);

const nightsOf = ({ checkIn, checkOut }) => {
  const nights = [];
  for (let ms = Date.parse(checkIn); ms < Date.parse(checkOut); ms += 86400000) {
    nights.push(new Date(ms).toISOString().slice(0, 10));
  }
  return nights;
};

// Per night, the set of rooms in use. Two people who share have the same key, so their
// room counts once, also on nights when only one of them is there.
const needed = new Map();
const guests = confirmed.filter((r) => r.accommodation !== null);
for (const guest of guests) {
  const { roomType, sharesWith } = guest.accommodation;
  const roomKey =
    roomType === "double" && sharesWith !== null ? [guest.id, sharesWith].sort().join("+") : guest.id;
  for (const night of nightsOf(guest.accommodation)) {
    if (!needed.has(night)) needed.set(night, { single: new Set(), double: new Set() });
    needed.get(night)[roomType].add(roomKey);
  }
}

const reserved = new Map(block.nights.map((n) => [n.date, n]));
const nights = [...new Set([...reserved.keys(), ...needed.keys()])].sort().map((date) => {
  const singlesNeeded = needed.get(date)?.single.size ?? 0;
  const doublesNeeded = needed.get(date)?.double.size ?? 0;
  const singlesReserved = reserved.get(date)?.singleRooms ?? 0;
  const doublesReserved = reserved.get(date)?.doubleRooms ?? 0;
  return {
    date,
    singlesNeeded,
    singlesReserved,
    singlesShort: Math.max(0, singlesNeeded - singlesReserved),
    doublesNeeded,
    doublesReserved,
    doublesShort: Math.max(0, doublesNeeded - doublesReserved),
  };
});

const confirmedIds = new Set(confirmed.map((r) => r.id));

return {
  hotel: block.hotel,
  releaseDate: block.releaseDate,
  confirmedPeopleWithRoom: guests.length,
  nights,
  shortNights: nights.filter((n) => n.singlesShort > 0 || n.doublesShort > 0).map((n) => n.date),
  // Counted as one double each, although the person they were going to share with is not confirmed.
  doublesWithUnconfirmedRoommate: guests
    .filter((g) => g.accommodation.sharesWith !== null && !confirmedIds.has(g.accommodation.sharesWith))
    .map((g) => g.fullName),
};
