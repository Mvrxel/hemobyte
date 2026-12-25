const readBookings = async () => {
  const all = new Map();
  let page = 1;
  while (page) {
    const result = await tools.listBookings({ from: "2026-05-01", to: "2026-05-31", page });
    for (const booking of result.bookings) all.set(booking.id, booking);
    page = result.nextPage;
  }
  return [...all.values()];
};

const [{ rooms }, bookings] = await Promise.all([tools.listRooms({}), readBookings()]);

const building = (room) => room.building.trim().toLowerCase();
let harbourRooms = rooms.filter((r) => building(r) === "harbour street");
if (harbourRooms.length === 0) harbourRooms = rooms.filter((r) => building(r).includes("harbour"));
if (harbourRooms.length === 0) {
  return {
    problem: "No rooms found at Harbour Street",
    buildings: [...new Set(rooms.map((r) => r.building))],
  };
}

const stats = new Map(harbourRooms.map((r) => [r.id, { room: r, bookings: 0, milliseconds: 0, noShows: 0 }]));
for (const booking of bookings) {
  const entry = stats.get(booking.roomId);
  // Start times are local Sydney times, so the month can be read from the text.
  if (!entry || booking.status === "cancelled" || !booking.start.startsWith("2026-05")) continue;
  entry.bookings += 1;
  entry.milliseconds += Date.parse(booking.end) - Date.parse(booking.start);
  if (booking.checkedInAt === null) entry.noShows += 1;
}

const toHours = (ms) => Math.round((ms / 3600000) * 100) / 100;
const rate = (s) => (s.bookings > 0 ? s.noShows / s.bookings : -1); // rooms without bookings go last

const sorted = [...stats.values()].sort(
  (a, b) => rate(b) - rate(a) || b.bookings - a.bookings || a.room.name.localeCompare(b.room.name),
);

const total = sorted.reduce(
  (sum, s) => ({
    bookings: sum.bookings + s.bookings,
    milliseconds: sum.milliseconds + s.milliseconds,
    noShows: sum.noShows + s.noShows,
  }),
  { bookings: 0, milliseconds: 0, noShows: 0 },
);

const toRow = (s) => ({
  bookings: s.bookings,
  hoursBooked: toHours(s.milliseconds),
  noShows: s.noShows,
  noShowPercent: s.bookings > 0 ? Math.round((s.noShows / s.bookings) * 100) : null,
});

return {
  building: [...new Set(harbourRooms.map((r) => r.building))].join(", "),
  period: "May 2026",
  rooms: sorted.map((s) => ({ room: s.room.name, level: s.room.level, seats: s.room.seats, ...toRow(s) })),
  total: toRow(total),
};
