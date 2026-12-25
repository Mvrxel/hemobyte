// Today is Monday, 16 March 2026, so last Thursday was 12 March.
const meetingDay = "2026-03-12";

const { minutes: found } = await tools.listMinutes({
  query: "Eastfield Depot steering",
  from: meetingDay,
  to: meetingDay,
});

if (found.length === 0) {
  const { minutes: others } = await tools.listMinutes({ query: "Eastfield", from: "2026-02-01" });
  return { found: false, meetingDay, otherEastfieldMinutes: others };
}

// If there are several versions, take the approved one, otherwise the one edited last.
const [chosen, ...otherMatches] = [...found].sort(
  (a, b) =>
    Number(b.status === "approved") - Number(a.status === "approved") ||
    b.updatedAt.localeCompare(a.updatedAt)
);
const minutes = await tools.getMinutes({ id: chosen.id });

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

// Deadlines have no year and lie after the meeting.
function toIsoDate(text) {
  const match = text.trim().match(/^(\d{1,2})(?:st|nd|rd|th)?\s+([a-z]+)\.?$/i);
  if (!match) return null;
  const month = MONTHS.indexOf(match[2].slice(0, 3).toLowerCase()) + 1;
  if (month === 0) return null;
  const monthAndDay = `${String(month).padStart(2, "0")}-${match[1].padStart(2, "0")}`;
  const year = Number(minutes.meetingDate.slice(0, 4));
  const sameYear = `${year}-${monthAndDay}`;
  return sameYear > minutes.meetingDate ? sameYear : `${year + 1}-${monthAndDay}`;
}

const actions = [];
const unreadableLines = [];
for (const line of minutes.text.split(/\r?\n/)) {
  if (!/^[\s\-*•]*ACTION\b/.test(line)) continue;
  const match = line.match(/^[\s\-*•]*ACTION\s+([^:]+):\s*(.+?)\s*$/);
  if (!match) {
    unreadableLines.push(line.trim());
    continue;
  }
  const deadline = match[2].match(/\s*\(by\s+([^()]+)\)\s*\.?$/i);
  actions.push({
    who: match[1].trim(),
    what: deadline ? match[2].slice(0, deadline.index).trim() : match[2],
    // A deadline that is not a plain day and month stays as it is written.
    by: deadline ? toIsoDate(deadline[1]) ?? deadline[1].trim() : null,
  });
}

const sortKey = (action) => {
  if (action.by === null) return "9999";
  return /^\d{4}-\d{2}-\d{2}$/.test(action.by) ? action.by : "9998";
};
actions.sort((a, b) => {
  const keyA = sortKey(a);
  const keyB = sortKey(b);
  return keyA < keyB ? -1 : keyA > keyB ? 1 : 0;
});

return {
  found: true,
  minutes: {
    id: minutes.id,
    committee: minutes.committee,
    meetingDate: minutes.meetingDate,
    status: minutes.status,
    minuteTaker: minutes.minuteTaker,
  },
  otherMatches,
  actionCount: actions.length,
  actions,
  unreadableLines,
};
