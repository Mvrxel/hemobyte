const DAY = "2026-09-24";

const inBatches = async (items, size, fn) => {
  const results = [];
  for (let i = 0; i < items.length; i += size) {
    results.push(...(await Promise.all(items.slice(i, i + size).map(fn))));
  }
  return results;
};

const { events: found } = await tools.searchEvents({ text: "data protection", from: DAY, to: DAY });
let events = found.filter((e) => e.status !== "cancelled");
const refreshers = events.filter((e) => /refresh/i.test(e.title));
if (refreshers.length > 0) events = refreshers;

if (events.length === 0) {
  const [sameDay, otherDays] = await Promise.all([
    tools.searchEvents({ text: "refresher", from: DAY, to: DAY }),
    tools.searchEvents({ text: "data protection" }),
  ]);
  const brief = (e) => ({ title: e.title, start: e.start, status: e.status });
  return {
    problem: "No confirmed data protection event on 24 September in the training calendar",
    cancelledThatDay: found.map(brief),
    otherRefreshersThatDay: sameDay.events.map(brief),
    dataProtectionEventsOnOtherDays: otherDays.events.map(brief),
  };
}

const readAttendees = async (eventId) => {
  const attendees = [];
  let page = 1;
  while (page !== null) {
    const result = await tools.listAttendees({ eventId, page });
    attendees.push(...result.attendees);
    page = result.nextPage;
  }
  return attendees;
};

// One entry per person, even if there are several sessions on the day.
const invited = new Map();
for (const event of events) {
  for (const a of await readAttendees(event.id)) {
    if (a.kind !== "person") continue;
    const key = a.email.trim().toLowerCase();
    if (!invited.has(key)) invited.set(key, { email: a.email, name: a.name, open: [], answered: [] });
    const entry = invited.get(key);
    const session = `${event.title}, ${event.start}`;
    if (a.response === "needsAction") entry.open.push(session);
    else entry.answered.push(`${session}: ${a.response}`);
  }
}
const pending = [...invited.values()].filter((p) => p.open.length > 0);

const lookUp = async (email) => {
  try {
    return { person: await tools.getPerson({ email }), error: null };
  } catch (error) {
    return { person: null, error: String(error?.message ?? error) };
  }
};

const people = await inBatches(pending, 10, async (p) => ({ ...p, ...(await lookUp(p.email)) }));

const managerEmails = new Map();
for (const p of people) {
  if (p.person?.managerEmail) managerEmails.set(p.person.managerEmail.trim().toLowerCase(), p.person.managerEmail);
}
const managers = new Map(
  await inBatches([...managerEmails], 10, async ([key, email]) => [key, { email, ...(await lookUp(email)) }]),
);

const groups = new Map();
const withoutManager = [];
for (const p of people) {
  const row = { name: p.person?.name ?? p.name, email: p.email, department: p.person?.department ?? null };
  if (events.length > 1) {
    row.unansweredSessions = p.open;
    if (p.answered.length > 0) row.answeredSessions = p.answered;
  }
  if (!p.person?.managerEmail) {
    row.reason = p.person ? "No line manager in the directory" : `Directory lookup failed: ${p.error}`;
    withoutManager.push(row);
    continue;
  }
  const key = p.person.managerEmail.trim().toLowerCase();
  if (!groups.has(key)) {
    const m = managers.get(key);
    groups.set(key, {
      managerName: m.person?.name ?? null,
      managerEmail: m.person?.email ?? m.email,
      ...(m.person ? {} : { managerLookupError: m.error }),
      notAnswered: [],
    });
  }
  groups.get(key).notAnswered.push(row);
}

const byName = (a, b) => a.name.localeCompare(b.name);
const byManager = [...groups.values()].sort((a, b) =>
  (a.managerName ?? a.managerEmail).localeCompare(b.managerName ?? b.managerEmail),
);
byManager.forEach((g) => g.notAnswered.sort(byName));
withoutManager.sort(byName);

return {
  events: events.map((e) => ({ title: e.title, start: e.start, location: e.location })),
  peopleInvited: invited.size,
  peopleNotAnswered: pending.length,
  byManager,
  withoutManager,
};
