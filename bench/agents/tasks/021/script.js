const meetingDate = "2026-03-10"; // Tuesday of this week

// Broad searches, because every word of a query has to be in the title.
const searches = await Promise.all([
  tools.searchDocuments({ query: "Highfield" }),
  tools.searchDocuments({ query: "depot relocation" }),
]);
const found = [
  ...new Map(searches.flatMap((result) => result.documents).map((doc) => [doc.id, doc])).values(),
].sort((a, b) => b.modifiedAt.localeCompare(a.modifiedAt));
const describe = (doc) => ({
  title: doc.title,
  type: doc.type,
  meetingDate: doc.meetingDate,
  author: doc.author,
  modifiedAt: doc.modifiedAt,
});

const minutes = found.filter((doc) => doc.type === "minutes" && doc.meetingDate === meetingDate);
if (minutes.length === 0) {
  return { problem: `No minutes found for the meeting on ${meetingDate}`, documentsFound: found.slice(0, 20).map(describe) };
}

// If several minutes fit, prefer the project board of the relocation, then a final version, then the last changed one.
let candidates = minutes;
for (const preferred of [
  (doc) => /relocation/i.test(doc.title),
  (doc) => /board/i.test(doc.title),
  (doc) => !/draft/i.test(doc.title),
]) {
  const matching = candidates.filter(preferred);
  if (matching.length > 0) candidates = matching;
}
const chosen = candidates[0];
const { text } = await tools.getDocumentText({ documentId: chosen.id });

const months = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const duePattern = new RegExp(
  `^(.*\\S)\\s+by\\s+(?:[a-z]+day,?\\s+)?(\\d{1,2})(?:st|nd|rd|th)?\\s+(${months.join("|")})[a-z]*\\.?(?:,?\\s+(\\d{4}))?$`,
  "i",
);

const actions = [];
for (const line of text.split(/\r?\n/)) {
  const actionLine = line.match(/^[^a-z]*ACTION:\s*(.+)$/i);
  if (!actionLine) continue;

  let rest = actionLine[1].trim().replace(/\.$/, "");
  let due = null;
  const dueMatch = rest.match(duePattern);
  if (dueMatch) {
    const [, before, day, month, year] = dueMatch;
    rest = before;
    const monthNumber = months.indexOf(month.toLowerCase()) + 1;
    due = `${year ?? meetingDate.slice(0, 4)}-${String(monthNumber).padStart(2, "0")}-${day.padStart(2, "0")}`;
  }

  // The first "to" ends the owner, except in a job title such as "PA to the Director".
  const ownerMatch = rest.match(/^(.+?)\s+to\s+(?!the\b)(.+)$/i);
  actions.push({
    who: ownerMatch ? ownerMatch[1] : null,
    what: ownerMatch ? ownerMatch[2] : rest,
    due,
  });
}

actions.sort((a, b) => {
  if (a.due === null || b.due === null) return (a.due === null) - (b.due === null);
  return a.due.localeCompare(b.due);
});

return {
  minutes: describe(chosen),
  otherMinutesOfThatDay: minutes.filter((doc) => doc.id !== chosen.id).map(describe),
  actions,
};
