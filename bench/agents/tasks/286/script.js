const FIRST_DAY = "2026-10-14"; // tomorrow, Wednesday
const LAST_DAY = "2026-10-16"; // Friday
const PURPOSE = "Recalculation of the widows' pensions";

const [{ environments }, { bookings }] = await Promise.all([
  tools.listEnvironments({}),
  tools.listBookings({ from: FIRST_DAY, to: LAST_DAY }),
]);

const blocking = bookings.filter(
  (b) => b.status === "confirmed" && b.firstDay <= LAST_DAY && b.lastDay >= FIRST_DAY
);

const suitable = environments
  .filter(
    (e) =>
      e.database.product === "Oracle" &&
      /^19(\D|$)/.test(e.database.version.trim()) &&
      e.memoryGb >= 32
  )
  .map((e) => ({ ...e, blockedBy: blocking.filter((b) => b.environmentId === e.id) }))
  // Least memory first; with the same memory, the one with fewer cores.
  .sort((a, b) => a.memoryGb - b.memoryGb || a.cpuCores - b.cpuCores || a.name.localeCompare(b.name));

const free = suitable.filter((e) => e.status === "available" && e.blockedBy.length === 0);

const describe = (e) => ({
  name: e.name,
  id: e.id,
  operatingSystem: e.operatingSystem,
  cpuCores: e.cpuCores,
  memoryGb: e.memoryGb,
  database: `${e.database.product} ${e.database.version}`,
  comment: e.comment,
});

let booking = null;
let booked = null;
const failedAttempts = [];
for (const environment of free) {
  try {
    booking = await tools.createBooking({
      environmentId: environment.id,
      firstDay: FIRST_DAY,
      lastDay: LAST_DAY,
      purpose: PURPOSE,
    });
    booked = environment;
    break;
  } catch (e) {
    // Somebody may have been faster; try the next one.
    failedAttempts.push({ name: environment.name, error: String(e?.message ?? e) });
  }
}

if (booked) {
  return {
    booked: true,
    environment: describe(booked),
    booking,
    otherFreeOnes: free.filter((e) => e !== booked).map((e) => ({ name: e.name, memoryGb: e.memoryGb })),
    failedAttempts,
  };
}

return {
  booked: false,
  failedAttempts,
  // Why none of the environments with Oracle 19 and enough memory could be booked.
  suitableButNotFree: suitable.map((e) => ({
    ...describe(e),
    status: e.status,
    bookings: e.blockedBy.map((b) => ({
      firstDay: b.firstDay,
      lastDay: b.lastDay,
      bookedBy: b.bookedBy,
      purpose: b.purpose,
    })),
  })),
};
