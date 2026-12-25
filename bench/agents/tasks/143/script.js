const DATE = "2026-04-27"; // Monday

const { interviews } = await tools.listInterviews({ date: DATE });
const withdrawnIds = new Set(interviews.filter((i) => i.status === "withdrawn").map((i) => i.id));
const lecturerInterviews = interviews.filter((i) => i.status !== "withdrawn" && /lecturer/i.test(i.vacancy.title));
if (lecturerInterviews.length === 0) {
  return {
    problem: `No lecturer interviews found on ${DATE}`,
    interviewsThatDay: interviews.map((i) => ({ vacancy: i.vacancy.title, candidate: i.candidate, status: i.status })),
  };
}

const panelIds = [...new Set(lecturerInterviews.map((i) => i.panelId))];
const panels = await Promise.all(
  panelIds.map(async (panelId) => ({ panelId, panel: await tools.getPanel({ panelId }) }))
);

// One entry per colleague, even if somebody sits on both panels.
const staff = new Map();
for (const { panelId, panel } of panels) {
  for (const member of panel.members) {
    if (member.external) continue;
    const key = member.email.toLowerCase();
    if (!staff.has(key)) staff.set(key, { name: member.name, email: member.email, panelIds: new Set() });
    staff.get(key).panelIds.add(panelId);
  }
}

const overlaps = (a, b) => Date.parse(a.start) < Date.parse(b.end) && Date.parse(a.end) > Date.parse(b.start);

function isInTheWay(entry, interview) {
  if (entry.showAs !== "busy" && entry.showAs !== "outOfOffice") return false;
  if (entry.interviewId !== null) {
    if (entry.interviewId === interview.id) return false; // the interview itself
    if (withdrawnIds.has(entry.interviewId)) return false; // does not take place any more
  }
  if (entry.allDay) return entry.start.slice(0, 10) <= DATE && entry.end.slice(0, 10) >= DATE;
  return overlaps(entry, interview);
}

const results = await Promise.all(
  [...staff.values()].map(async (person) => {
    let entries;
    try {
      ({ entries } = await tools.getCalendar({ email: person.email, date: DATE }));
    } catch (error) {
      return { person, error: error.message, conflicts: [] };
    }

    const ownInterviews = lecturerInterviews.filter((i) => person.panelIds.has(i.panelId));
    const conflicts = [];
    for (const interview of ownInterviews) {
      const blocking = entries.filter((e) => isInTheWay(e, interview));
      const inTheWay = blocking.map((e) => ({
        title: e.title ?? "(private entry)",
        showAs: e.showAs,
        allDay: e.allDay,
        start: e.allDay ? e.start : e.start.slice(0, 16),
        end: e.allDay ? e.end : e.end.slice(0, 16),
      }));

      // Somebody on both panels can also clash with an interview that is missing from the calendar.
      const otherInterviews = ownInterviews.filter(
        (o) => o.id !== interview.id && overlaps(o, interview) && !blocking.some((e) => e.interviewId === o.id)
      );
      for (const other of otherInterviews) {
        inTheWay.push({
          title: `Interview with ${other.candidate} (${other.vacancy.title})`,
          showAs: "busy",
          allDay: false,
          start: other.start.slice(0, 16),
          end: other.end.slice(0, 16),
        });
      }

      if (inTheWay.length > 0) {
        conflicts.push({
          candidate: interview.candidate,
          vacancy: interview.vacancy.title,
          interviewStart: interview.start.slice(0, 16),
          interviewEnd: interview.end.slice(0, 16),
          room: interview.room,
          inTheWay,
        });
      }
    }
    return { person, error: null, conflicts };
  })
);

return {
  date: DATE,
  panels: panels.map(({ panelId, panel }) => ({
    name: panel.name,
    vacancies: [...new Set(lecturerInterviews.filter((i) => i.panelId === panelId).map((i) => i.vacancy.title))],
    interviews: lecturerInterviews.filter((i) => i.panelId === panelId).length,
  })),
  doubleBooked: results
    .filter((r) => r.conflicts.length > 0)
    .map((r) => ({ name: r.person.name, conflicts: r.conflicts })),
  free: results.filter((r) => !r.error && r.conflicts.length === 0).map((r) => r.person.name),
  calendarNotReadable: results.filter((r) => r.error).map((r) => ({ name: r.person.name, error: r.error })),
};
