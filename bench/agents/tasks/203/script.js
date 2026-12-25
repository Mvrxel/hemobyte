const site = "basel";
const date = "2026-10-07";

const loadEvents = async () => {
  const all = [];
  let page = 1;
  while (page !== null) {
    const result = await tools.listEvents({ site, date, page });
    all.push(...result.events);
    page = result.nextPage;
  }
  return all;
};

const [events, { passes }] = await Promise.all([
  loadEvents(),
  tools.listVisitorPasses({ site, date }),
]);

const normalize = (email) => email.trim().toLowerCase();

// Meetings without a room take place online only, so nobody comes to the building for them.
const meetings = events
  .filter((e) => e.status === "confirmed" && e.room !== null)
  .sort((a, b) => Date.parse(a.start) - Date.parse(b.start));

// The meetings are in order of start time, so the first one found for a visitor is their first of the day.
const visitors = new Map();
for (const meeting of meetings) {
  for (const attendee of meeting.attendees) {
    if (!attendee.external || attendee.attendance !== "inPerson" || attendee.response === "declined") continue;
    const key = normalize(attendee.email);
    if (!visitors.has(key)) visitors.set(key, { attendee, meeting });
  }
}

// A requested pass is already registered and gets printed on the day; only cancelled ones are not valid.
const emailsWithPass = new Set(
  passes.filter((p) => p.status !== "cancelled").map((p) => normalize(p.visitorEmail))
);

const hostEmails = [...new Set([...visitors.values()].map((v) => v.meeting.organizerEmail))];
const [hosts, companies] = await Promise.all([
  Promise.all(
    hostEmails.map(async (email) => {
      try {
        return [email, await tools.getEmployee({ email })];
      } catch (error) {
        // One host who cannot be looked up must not cost reception the whole list.
        return [email, { name: null, extension: null, lookupError: error.message }];
      }
    })
  ).then((pairs) => new Map(pairs)),
  Promise.all(
    [...visitors].map(async ([key, { attendee }]) => {
      const { contact } = await tools.findContact({ email: attendee.email });
      return [key, contact?.company ?? null];
    })
  ).then((pairs) => new Map(pairs)),
]);

const list = [...visitors]
  .map(([key, { attendee, meeting }]) => {
    const host = hosts.get(meeting.organizerEmail);
    return {
      // The start is already in Swiss local time.
      time: meeting.start.slice(11, 16),
      room: meeting.room,
      visitor: attendee.name,
      email: attendee.email,
      company: companies.get(key),
      host: host.name ?? meeting.organizerEmail,
      hostExtension: host.extension,
      ...(host.lookupError ? { hostLookupError: host.lookupError } : {}),
      hasValidPass: emailsWithPass.has(key),
    };
  })
  .sort((a, b) => a.time.localeCompare(b.time) || a.visitor.localeCompare(b.visitor));

return {
  site,
  date,
  visitorCount: list.length,
  withoutValidPassCount: list.filter((v) => !v.hasValidPass).length,
  visitors: list,
};
