const YEAR = 2026;

const [{ members }, { meetings }] = await Promise.all([
  tools.listCommitteeMembers({}),
  tools.listMeetings({ year: YEAR }),
]);
const committeeMeetings = meetings.filter((meeting) => meeting.kind === "committee");
const heldMeetings = committeeMeetings.filter((meeting) => meeting.status === "held");

// Somebody who changed office or came back may have several records: one line per person.
const people = new Map();
for (const member of members) {
  const key = member.name.trim().replace(/\s+/g, " ").toLowerCase();
  if (!people.has(key)) {
    people.set(key, { name: member.name.trim(), ids: new Set(), terms: [], attended: 0, apologies: 0, absent: 0 });
  }
  const person = people.get(key);
  person.ids.add(member.id);
  person.terms.push({ office: member.office, start: member.termStart, end: member.termEnd });
}
const inOffice = (person, date) =>
  person.terms.some((term) => term.start <= date && (term.end === null || term.end >= date));

const meetingsWithoutSheet = [];
const sheets = await Promise.all(
  heldMeetings.map(async (meeting) => {
    try {
      const { entries } = await tools.getAttendance({ meetingId: meeting.id });
      return { meeting, entries };
    } catch (error) {
      meetingsWithoutSheet.push({ date: meeting.date, title: meeting.title, error: error.message });
      return null;
    }
  })
);

const inconsistencies = [];
for (const sheet of sheets) {
  if (!sheet) continue;
  const { meeting, entries } = sheet;
  const committeeEntries = entries.filter((entry) => entry.attendedAs === "committee");
  const counted = new Set();

  for (const person of people.values()) {
    if (!inOffice(person, meeting.date)) continue;
    const entry = committeeEntries.find((candidate) => person.ids.has(candidate.memberId));
    if (!entry) {
      inconsistencies.push(`${meeting.date}: ${person.name} was in office but has no committee entry on the sheet (not counted)`);
      continue;
    }
    counted.add(entry);
    if (entry.status === "present" || entry.status === "online") person.attended++;
    else if (entry.status === "apologies") person.apologies++;
    else person.absent++;
  }

  for (const entry of committeeEntries) {
    if (!counted.has(entry)) {
      inconsistencies.push(
        `${meeting.date}: ${entry.name} is on the sheet as a committee member (${entry.status}) but was not in office that day according to the member list, or is entered twice (not counted)`
      );
    }
  }
}

const rows = [];
const inOfficeWithoutMeeting = [];
for (const person of people.values()) {
  const total = person.attended + person.apologies + person.absent;
  const termsInYear = person.terms.filter(
    (term) => term.start <= `${YEAR}-12-31` && (term.end === null || term.end >= `${YEAR}-01-01`)
  );
  if (total === 0) {
    if (termsInYear.length > 0) inOfficeWithoutMeeting.push({ name: person.name, terms: termsInYear });
    continue;
  }
  const wholeYear = termsInYear.some(
    (term) => term.start <= `${YEAR}-01-01` && (term.end === null || term.end >= `${YEAR}-12-31`)
  );
  rows.push({
    share: person.attended / total,
    line: {
      name: person.name,
      meetingsInOffice: total,
      attended: person.attended,
      missedWithApologies: person.apologies,
      missedWithoutApologies: person.absent,
      attendancePercent: Math.round((100 * person.attended) / total),
      ...(wholeYear ? {} : { terms: termsInYear }),
    },
  });
}
rows.sort(
  (a, b) => b.share - a.share || b.line.attended - a.line.attended || a.line.name.localeCompare(b.line.name)
);

return {
  committeeMeetingsCounted: heldMeetings.length - meetingsWithoutSheet.length,
  meetings: heldMeetings.map((meeting) => `${meeting.date} ${meeting.title}`),
  committeeMeetingsNotHeld: committeeMeetings
    .filter((meeting) => meeting.status !== "held")
    .map((meeting) => `${meeting.date} ${meeting.title} (${meeting.status})`),
  attendance: rows.map((row) => row.line),
  inOfficeWithoutMeeting,
  meetingsWithoutSheet,
  inconsistencies,
};
