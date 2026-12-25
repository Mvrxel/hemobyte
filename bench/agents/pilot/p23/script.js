// Last week, Monday to Friday
const from = "2026-04-13";
const to = "2026-04-17";

const [{ rooms }, { bookings }] = await Promise.all([
  tools.listRooms({}),
  tools.listBookings({ from, to }),
]);

const usage = new Map(rooms.map((room) => [room.id, { minutes: 0, meetings: 0 }]));
for (const booking of bookings) {
  const roomUsage = usage.get(booking.roomId);
  if (booking.status !== "confirmed" || !roomUsage) continue;
  roomUsage.minutes += (Date.parse(booking.end) - Date.parse(booking.start)) / 60000;
  roomUsage.meetings += 1;
}

// Starts from the list of rooms, so rooms that were not used at all are included with 0 hours.
const result = rooms
  .map((room) => ({ room, ...usage.get(room.id) }))
  .sort((a, b) => a.minutes - b.minutes || a.room.name.localeCompare(b.room.name))
  .map(({ room, minutes, meetings }) => ({
    room: room.name,
    hoursUsed: Math.round((minutes / 60) * 100) / 100,
    seats: room.seats,
    meetings,
  }));

return { from, to, rooms: result };
