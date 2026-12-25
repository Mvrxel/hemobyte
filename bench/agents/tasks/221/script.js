const DAYS = ["2026-06-15", "2026-06-16", "2026-06-17", "2026-06-18", "2026-06-19"];
const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const NEEDED = 3 * HOUR;

// All times are local times in Cork, put on one time line as if they were UTC.
const at = (day, time) => Date.parse(`${day}T${time.padStart(5, "0")}:00Z`);
const localTime = (iso) => Date.parse(`${iso.slice(0, 16)}:00Z`);
const clock = (ms) => new Date(ms).toISOString().slice(11, 16);
const stamp = (ms) => new Date(ms).toISOString().slice(0, 16).replace("T", " ");
const weekday = (day) =>
  ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][
    new Date(`${day}T00:00:00Z`).getUTCDay()
  ];

const [resources, rota] = await Promise.all([
  tools.listResources({}),
  // From Sunday, in case a night shift runs into Monday.
  tools.getStaffRota({ from: "2026-06-14", to: "2026-06-19" }),
]);

const bays = resources.filter((resource) => /loading\s*bay/i.test(resource.name) && resource.bookable);
if (bays.length === 0) {
  return {
    problem: "No bookable loading bay found",
    resources: resources.map(({ name, location, bookable }) => ({ name, location, bookable })),
  };
}
const colms = [...new Set(rota.map((shift) => shift.person).filter((person) => /\bcolm\b/i.test(person)))];
if (colms.length === 0) {
  return {
    problem: "Colm has no shifts next week",
    staffOnRota: [...new Set(rota.map((shift) => `${shift.person} (${shift.role})`))],
  };
}

// Shifts of one person as time spans; spans that touch or overlap count as one.
function shiftSpans(person) {
  const spans = rota
    .filter((shift) => shift.person === person)
    .map((shift) => {
      const day = shift.date.slice(0, 10);
      const start = at(day, shift.from);
      const end = at(day, shift.to);
      return { start, end: end <= start ? end + DAY : end };
    })
    .sort((a, b) => a.start - b.start);
  const merged = [];
  for (const span of spans) {
    const last = merged[merged.length - 1];
    if (last && span.start <= last.end) last.end = Math.max(last.end, span.end);
    else merged.push({ ...span });
  }
  return merged;
}

function earliestStart(day, spans, blocked) {
  for (const span of spans) {
    let start = Math.max(span.start, at(day, "08:00"));
    const limit = Math.min(span.end, at(day, "16:00"));
    for (const booking of blocked) {
      if (booking.end <= start) continue;
      if (booking.start >= start + NEEDED) break;
      start = booking.end;
    }
    if (start + NEEDED <= limit) return start;
  }
  return null;
}

const options = [];
for (const bay of bays) {
  // Start a week early to catch a long booking that runs into next week.
  const bookings = await tools.listBookings({ resourceId: bay.id, from: "2026-06-08", to: "2026-06-19" });
  const blocked = bookings
    .filter((booking) => booking.status !== "cancelled")
    .map((booking) => ({ ...booking, start: localTime(booking.start), end: localTime(booking.end) }))
    .sort((a, b) => a.start - b.start);

  for (const person of colms) {
    const spans = shiftSpans(person);
    const days = DAYS.map((day) => {
      const start = earliestStart(day, spans, blocked);
      const touchesDay = (span) => span.start < at(day, "16:00") && span.end > at(day, "08:00");
      return {
        day,
        weekday: weekday(day),
        earliestSlot: start === null ? null : `${clock(start)}-${clock(start + NEEDED)}`,
        shift: spans.filter(touchesDay).map((span) => `${stamp(span.start)} to ${stamp(span.end)}`),
        bayBlocked: blocked
          .filter(touchesDay)
          .map((booking) => `${stamp(booking.start)} to ${stamp(booking.end)} (${booking.status}, ${booking.bookedBy})`),
      };
    });
    const first = days.find((entry) => entry.earliestSlot !== null);
    options.push({
      loadingBay: bay.name,
      location: bay.location,
      forkliftDriver: person,
      earliest: first ? { day: first.day, weekday: first.weekday, slot: first.earliestSlot } : null,
      days,
    });
  }
}

const sortKey = (option) => (option.earliest ? `${option.earliest.day} ${option.earliest.slot}` : "9999");
options.sort((a, b) => sortKey(a).localeCompare(sortKey(b)));

// Usually one option. There are more if several loading bays or several people called Colm exist.
return { times: "local time in Cork", options };
