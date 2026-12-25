const SUPPLIER = "Brennan Timber";
const PO_NUMBER = "4500718822";
const DURATION = 90; // minutes
const STEP = 15;
const FIRST_DAY = "2026-10-21"; // tomorrow
const LAST_DAY = "2027-01-20";
const BOOKINGS_FROM = "2026-09-20"; // early enough for long bookings that are still running
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

// Local warehouse times are handled as plain minutes, without any time zone conversion.
const toMinutes = (local) => Date.parse(`${local.slice(0, 16)}:00Z`) / 60000;
const toLocal = (minutes) => new Date(minutes * 60000).toISOString().slice(0, 16);

const [bays, openingHours] = await Promise.all([tools.listBays({}), tools.getOpeningHours({})]);
const hoursByWeekday = new Map(openingHours.map((h) => [h.weekday, h]));
const sideBays = bays.filter((b) => b.sideUnloading && b.status === "in_service");
if (sideBays.length === 0) {
  return { booked: false, problem: "No bay for side unloading is in service", bays };
}

async function loadBookings() {
  const bookings = await tools.listBayBookings({ from: BOOKINGS_FROM, to: LAST_DAY });
  return bookings.filter((b) => b.status !== "cancelled");
}

function isFree(bookings, bayId, start) {
  return !bookings.some(
    (b) => b.bayId === bayId && toMinutes(b.start) < start + DURATION && toMinutes(b.end) > start
  );
}

function earliestSlot(bay, bookings) {
  const bayBookings = bookings.filter((b) => b.bayId === bay.id);
  const lastDay = toMinutes(`${LAST_DAY}T00:00`);
  for (let day = toMinutes(`${FIRST_DAY}T00:00`); day <= lastDay; day += 24 * 60) {
    const date = toLocal(day).slice(0, 10);
    const weekday = WEEKDAYS[new Date(day * 60000).getUTCDay()];
    const hours = hoursByWeekday.get(weekday);
    if (!hours || hours.opens === null || hours.closes === null) continue;
    const opens = Math.ceil(toMinutes(`${date}T${hours.opens}`) / STEP) * STEP;
    const closes = toMinutes(`${date}T${hours.closes}`);
    for (let start = opens; start + DURATION <= closes; start += STEP) {
      if (isFree(bayBookings, bay.id, start)) return { bay, weekday, start };
    }
  }
  return null;
}

const describe = (slot) => ({
  bayId: slot.bay.id,
  bay: slot.bay.name,
  maxVehicleLengthM: slot.bay.maxVehicleLengthM,
  weekday: slot.weekday,
  start: toLocal(slot.start),
  end: toLocal(slot.start + DURATION),
});

const MAX_ATTEMPTS = 3;
for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
  const bookings = await loadBookings();
  // Earliest first; at the same time, the bay that takes the longer vehicle.
  const slots = sideBays
    .map((bay) => earliestSlot(bay, bookings))
    .filter((slot) => slot !== null)
    .sort((a, b) => a.start - b.start || b.bay.maxVehicleLengthM - a.bay.maxVehicleLengthM);
  if (slots.length === 0) {
    return { booked: false, problem: `No free slot of ${DURATION} minutes up to ${LAST_DAY}` };
  }

  const best = slots[0];
  const summary = {
    slot: describe(best),
    // For the case that the truck is too long for the booked bay.
    earliestInOtherSideBays: slots.slice(1).map(describe),
    otherBookingsForThisPo: bookings
      .filter((b) => b.poNumber === PO_NUMBER)
      .map((b) => ({ id: b.id, bayId: b.bayId, start: b.start, end: b.end, supplier: b.supplier, status: b.status })),
  };

  try {
    const booking = await tools.bookBay({
      bayId: best.bay.id,
      start: toLocal(best.start),
      end: toLocal(best.start + DURATION),
      supplier: SUPPLIER,
      poNumber: PO_NUMBER,
      notes: "Curtain-sider, side unloading",
    });
    return { booked: true, booking, ...summary };
  } catch (error) {
    const current = await loadBookings();
    const ours = current.find(
      (b) => b.bayId === best.bay.id && b.poNumber === PO_NUMBER && toMinutes(b.start) === best.start
    );
    if (ours) return { booked: true, booking: ours, ...summary };
    // Only move on to another slot if somebody else has taken this one in the meantime.
    if (isFree(current, best.bay.id, best.start) || attempt === MAX_ATTEMPTS) {
      return { booked: false, problem: error.message, ...summary };
    }
  }
}
