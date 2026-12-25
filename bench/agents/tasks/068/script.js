const now = Date.parse("2026-12-06T17:00:00Z");
const { events } = await tools.listEvents({ from: "2026-09-02", to: "2026-12-06" });

const sport = events.filter((e) => e.category === "sport" && e.child !== null && !e.cancelled);

const drivers = new Map(["Katrin", "Jonas", "Oma"].map((name) => [name, { there: 0, back: 0 }]));
const seen = new Set();
let sharedDrives = 0;
let withoutFamilyDriver = 0;

function count(direction, driver, time, place) {
  if (Date.parse(time) > now) return; // still to come today
  const name = driver?.trim();
  if (!name) {
    withoutFamilyDriver += 1;
    return;
  }
  // Both children taken to the same place at the same time is one drive.
  const key = JSON.stringify([direction, name, Date.parse(time), place]);
  if (seen.has(key)) {
    sharedDrives += 1;
    return;
  }
  seen.add(key);
  if (!drivers.has(name)) drivers.set(name, { there: 0, back: 0 });
  drivers.get(name)[direction] += 1;
}

for (const event of sport) {
  count("there", event.driverThere, event.start, event.place);
  count("back", event.driverBack, event.end, event.place);
}

return {
  drives: [...drivers]
    .map(([name, { there, back }]) => ({ name, there, back, total: there + back }))
    .sort((a, b) => b.total - a.total),
  tripsWithoutFamilyDriver: withoutFamilyDriver,
  drivesWithBothChildrenCountedOnce: sharedDrives,
};
