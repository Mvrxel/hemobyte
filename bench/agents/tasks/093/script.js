const DAYS = [
  { date: "2026-01-19", label: "Monday, January 19" },
  { date: "2026-01-20", label: "Tuesday, January 20" },
  { date: "2026-01-22", label: "Thursday, January 22" },
  { date: "2026-01-23", label: "Friday, January 23" },
];
const OPEN = 8 * 60;
const CLOSE = 16 * 60;
const VISIT = 90;
const DRIVE = 30;
const STEP = 30;
const MINUTE = 60000;

const [{ calendars }, firstSearch] = await Promise.all([
  tools.listCalendars({}),
  tools.findContacts({ name: "Karen Holm" }),
]);

// The contact
let contacts = firstSearch.contacts;
if (contacts.length === 0) {
  const { contacts: holms } = await tools.findContacts({ name: "Holm" });
  contacts = holms.filter((c) => /karen/i.test(c.name));
}
const exact = contacts.filter((c) => c.name.trim().replace(/\s+/g, " ").toLowerCase() === "karen holm");
let matches = exact.length > 0 ? exact : contacts;
for (const better of [(c) => c.email, (c) => c.status !== "supplier", (c) => c.status === "lead"]) {
  if (matches.length > 1 && matches.some(better)) matches = matches.filter(better);
}
const karen = matches.length === 1 ? matches[0] : null;

// The calendars. If "work" or "family" cannot be told by name, respect all of the user's own calendars.
const pick = (pattern) => {
  const named = calendars.filter((c) => pattern.test(c.name));
  const own = named.filter((c) => c.mine);
  return own.length > 0 ? own : named;
};
const work = pick(/\bwork\b/i);
const family = pick(/\bfamily\b/i);
const bothFound = work.length > 0 && family.length > 0;
const used = bothFound
  ? [...new Set([...work, ...family])]
  : [...new Set([...calendars.filter((c) => c.mine), ...work, ...family])];
if (used.length === 0) {
  return { problem: "No work or family calendar found, so no draft was made", calendars };
}

// Start early in the month to catch long events that began before next week.
const eventLists = await Promise.all(
  used.map(async (calendar) => {
    const { events } = await tools.listEvents({ calendarId: calendar.id, from: "2026-01-01", to: "2026-01-24" });
    return events.map((e) => ({ ...e, calendar: calendar.name }));
  }),
);
const events = eventLists.flat().filter((e) => e.status !== "cancelled" && e.busy);

// Local time is UTC plus the offset that the user's events have. There is no clock change in January.
const offsetOf = (time) => {
  const match = /([+-])(\d{2}):?(\d{2})$/.exec(time);
  return match ? (match[1] === "-" ? -1 : 1) * (Number(match[2]) * 60 + Number(match[3])) : 0;
};
const mostCommonOffset = (list) => {
  const counts = new Map();
  for (const e of list) {
    if (!e.allDay) counts.set(offsetOf(e.start), (counts.get(offsetOf(e.start)) ?? 0) + 1);
  }
  return [...counts].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
};
const workNames = new Set(work.map((c) => c.name));
const offset = mostCommonOffset(events.filter((e) => workNames.has(e.calendar))) ?? mostCommonOffset(events) ?? 0;

const clock = (minutes) => {
  const hour = Math.floor(minutes / 60);
  const minute = String(minutes % 60).padStart(2, "0");
  return `${hour % 12 === 0 ? 12 : hour % 12}:${minute} ${hour < 12 ? "a.m." : "p.m."}`;
};

const results = DAYS.map(({ date, label }) => {
  const midnight = Date.parse(`${date}T00:00:00Z`);
  const allDay = events.filter((e) => e.allDay && e.start.slice(0, 10) <= date && e.end.slice(0, 10) >= date);
  // Minutes after local midnight of this day
  const timed = events
    .filter((e) => !e.allDay)
    .map((e) => ({
      title: e.title,
      calendar: e.calendar,
      start: (Date.parse(e.start) - midnight) / MINUTE + offset,
      end: (Date.parse(e.end) - midnight) / MINUTE + offset,
    }))
    .filter((e) => e.end > 0 && e.start < 24 * 60)
    .sort((a, b) => a.start - b.start);

  let found = null;
  if (allDay.length === 0) {
    for (let start = OPEN; start + VISIT <= CLOSE; start += STEP) {
      const free = timed.every((e) => e.end + DRIVE <= start || start + VISIT + DRIVE <= e.start);
      if (free) {
        found = start;
        break;
      }
    }
  }

  return {
    date,
    day: label,
    time: found === null ? null : `${clock(found)} to ${clock(found + VISIT)}`,
    entriesThatDay: [
      ...allDay.map((e) => `all day: ${e.title} (${e.calendar})`),
      ...timed.map((e) => {
        const from = e.start < 0 ? "earlier" : clock(e.start);
        const to = e.end >= 24 * 60 ? "later" : clock(e.end);
        return `${from} to ${to}: ${e.title} (${e.calendar})`;
      }),
    ],
  };
});

const offered = results.filter((r) => r.time !== null);

let draft;
if (offered.length === 0) {
  draft = { created: false, reason: "No free time on any of the four days" };
} else if (karen === null) {
  draft = {
    created: false,
    reason: matches.length === 0 ? "No contact named Karen Holm" : "More than one contact fits",
    contacts: matches,
  };
} else if (!karen.email) {
  draft = { created: false, reason: "The contact has no email address" };
} else {
  const subject = "Visit to look at your roof for solar panels";
  const body = [
    "Hi Karen,",
    "",
    "Thank you for your interest in solar panels. I'd be happy to come and look at your roof next week. The visit takes about an hour and a half. This is when I could be there:",
    "",
    ...offered.map((r) => `- ${r.day}, ${r.time}`),
    "",
    "Please let me know what suits you.",
    "",
    "Kind regards",
  ].join("\n");
  try {
    const { draftId } = await tools.createDraft({ to: karen.email, subject, body });
    draft = { created: true, draftId, to: karen.email, subject, body };
  } catch (error) {
    draft = { created: false, reason: `Saving the draft failed: ${error?.message ?? error}`, subject, body };
  }
}

return {
  times: results,
  draft,
  contact: karen,
  calendarsUsed: used.map((c) => ({ name: c.name, timeZone: c.timeZone })),
  workAndFamilyCalendarFoundByName: bothFound,
};
