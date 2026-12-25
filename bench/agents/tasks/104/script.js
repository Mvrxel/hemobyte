// ---- Find the lease and its last two drafts ----

let { documents: leases } = await tools.listDocuments({ kind: "premises_lease" });
if (leases.length === 0) {
  const { documents } = await tools.listDocuments({});
  leases = documents.filter((doc) => /\blease\b/i.test(doc.name));
}
// Most recently updated first. The one called "shop" wins if there are several.
const byDate = [...leases].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
const lease = byDate.find((doc) => /\bshop\b/i.test(doc.name)) ?? byDate[0];
if (!lease) return { error: "No lease found in the shared folder" };

const { versions: unsorted } = await tools.listVersions({ documentId: lease.id });
const versions = [...unsorted].sort((a, b) => b.number - a.number);
const describeVersion = ({ number, uploadedBy, uploadedAt, comment }) => ({ number, uploadedBy, uploadedAt, comment });
const documentInfo = {
  name: lease.name,
  sharedWith: lease.sharedWith,
  versions: versions.slice(0, 6).map(describeVersion),
  otherLeases: byDate.filter((doc) => doc.id !== lease.id).map((doc) => ({ name: doc.name, sharedWith: doc.sharedWith, updatedAt: doc.updatedAt })),
};
if (versions.length < 2) return { error: "There is no earlier draft to compare with", document: documentInfo };

const [newVersion, oldVersion] = versions;
const [{ text: newText }, { text: oldText }] = await Promise.all([
  tools.getVersionText({ versionId: newVersion.id }),
  tools.getVersionText({ versionId: oldVersion.id }),
]);

// ---- Split into clauses ----

function splitClauses(text) {
  const lines = text.replace(/\r\n?/g, "\n").split("\n");
  let candidates = [];
  lines.forEach((line, index) => {
    const match = line.match(/^(\s*)(\d{1,3})\.\s+(\S.*?)\s*$/);
    if (match) candidates.push({ index, indented: match[1] !== "", number: Number(match[2]), heading: match[3] });
  });

  // Numbered lists inside a clause look like headings too. Three or more items directly below each other, counting from 1, are a list.
  const isDirectlyAfter = (a, b) => b.number === a.number + 1 && lines.slice(a.index + 1, b.index).every((line) => !line.trim());
  const listItems = new Set();
  for (let start = 0; start < candidates.length; start++) {
    if (candidates[start].number !== 1) continue;
    let end = start;
    while (end + 1 < candidates.length && isDirectlyAfter(candidates[end], candidates[end + 1])) end++;
    if (end - start >= 2) for (let i = start; i <= end; i++) listItems.add(candidates[i]);
  }
  candidates = candidates.filter((candidate) => !listItems.has(candidate));

  // Of the rest, take the rising row of numbers that looks most like headings. A number may be missing if a clause was dropped.
  const best = [];
  candidates.forEach((candidate, i) => {
    let weight = 2;
    if (/[.;,:]$/.test(candidate.heading)) weight -= 1.25;
    if (candidate.heading.length > 60) weight -= 1;
    if (/^\p{Ll}/u.test(candidate.heading)) weight -= 1;
    if (candidate.indented) weight -= 1;
    if (candidate.index > 0 && !lines[candidate.index - 1].trim()) weight += 0.25;
    best[i] = { score: weight - 0.2 * Math.max(0, candidate.number - 1), previous: -1 };
    for (let k = 0; k < i; k++) {
      const gap = candidate.number - candidates[k].number - 1;
      if (gap < 0) continue;
      const score = best[k].score + weight - 0.2 * gap;
      if (score > best[i].score) best[i] = { score, previous: k };
    }
  });
  let at = -1;
  best.forEach((entry, i) => {
    if (at === -1 || entry.score > best[at].score) at = i;
  });
  const headings = [];
  while (at !== -1) {
    headings.unshift(candidates[at]);
    at = best[at].previous;
  }

  const seen = new Map();
  const clauses = headings.map((heading, i) => {
    const nextIndex = i + 1 < headings.length ? headings[i + 1].index : lines.length;
    const name = heading.heading.toLowerCase().replace(/&/g, " and ").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
    const count = (seen.get(name) ?? 0) + 1;
    seen.set(name, count);
    return {
      key: `${name}#${count}`,
      number: heading.number,
      heading: heading.heading,
      wording: lines.slice(heading.index + 1, nextIndex).join("\n").trim(),
    };
  });
  return { titleLines: lines.slice(0, headings.length > 0 ? headings[0].index : lines.length).join("\n").trim(), clauses };
}

const before = splitClauses(oldText);
const after = splitClauses(newText);
if (before.clauses.length === 0 || after.clauses.length === 0) {
  return {
    error: "Could not find numbered clauses in both drafts",
    document: documentInfo,
    startOfOldDraft: oldText.slice(0, 1500),
    startOfNewDraft: newText.slice(0, 1500),
  };
}

// ---- Compare ----

// Without any white space, so that line breaks and spacing never count.
const comparable = (text) =>
  text
    .replace(/[\s\p{Cf}]+/gu, "")
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"');

// Puts broken lines back together and keeps paragraphs and list items.
const readable = (text) =>
  text
    .split(/\n\s*\n/)
    .map((paragraph) =>
      paragraph
        .replace(/(\p{L})-\n\s*(?=\p{L})/gu, "$1-")
        .replace(/[ \t]*\n(?!\s*(?:[-*•–]|\(?\w{1,2}[.)]|\d+(?:\.\d+)+\.?)\s)\s*/g, " ")
        .replace(/[^\S\n]+/g, " ")
        .trim()
    )
    .filter(Boolean)
    .join("\n\n");

// "clause 7" becomes "clause <heading>", to recognise references that only moved with the numbering.
function withClauseNames(text, clauses) {
  const names = new Map(clauses.map((clause) => [clause.number, clause.key]));
  return text.replace(/\b(clauses?|sections?)\s+(\d+)\b/gi, (whole, word, number) =>
    names.has(Number(number)) ? `${word} <${names.get(Number(number))}>` : whole
  );
}

const wordsOf = (text) => new Set(text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []);
function similarity(a, b) {
  const wordsA = wordsOf(a);
  const wordsB = wordsOf(b);
  if (wordsA.size + wordsB.size === 0) return 0;
  return (2 * [...wordsA].filter((word) => wordsB.has(word)).length) / (wordsA.size + wordsB.size);
}

// Clauses belong together if they have the same heading, whatever their number.
const oldByKey = new Map(before.clauses.map((clause) => [clause.key, clause]));
const pairs = [];
let added = [];
for (const clause of after.clauses) {
  const match = oldByKey.get(clause.key);
  if (match) pairs.push({ old: match, new: clause, headingChanged: false });
  else added.push(clause);
}
const newKeys = new Set(after.clauses.map((clause) => clause.key));
let dropped = before.clauses.filter((clause) => !newKeys.has(clause.key));

// What is left over may be the same clause under another heading. The most similar ones are matched first.
const likely = dropped
  .flatMap((oldClause) => added.map((newClause) => ({ oldClause, newClause, score: similarity(oldClause.wording, newClause.wording) })))
  .filter(({ score }) => score >= 0.65)
  .sort((a, b) => b.score - a.score);
for (const { oldClause, newClause } of likely) {
  if (!dropped.includes(oldClause) || !added.includes(newClause)) continue;
  pairs.push({ old: oldClause, new: newClause, headingChanged: true });
  dropped = dropped.filter((clause) => clause !== oldClause);
  added = added.filter((clause) => clause !== newClause);
}

const changed = [];
const unchanged = [];
for (const pair of pairs.sort((a, b) => a.new.number - b.new.number)) {
  const sameWording = comparable(pair.old.wording) === comparable(pair.new.wording);
  if (sameWording && !pair.headingChanged) {
    unchanged.push({ heading: pair.new.heading, oldNumber: pair.old.number, newNumber: pair.new.number });
    continue;
  }
  changed.push({
    oldClause: `${pair.old.number}. ${pair.old.heading}`,
    newClause: `${pair.new.number}. ${pair.new.heading}`,
    headingChanged: pair.headingChanged,
    wordingChanged: !sameWording,
    onlyClauseReferencesRenumbered:
      !sameWording &&
      comparable(withClauseNames(pair.old.wording, before.clauses)) === comparable(withClauseNames(pair.new.wording, after.clauses)),
    oldWording: readable(pair.old.wording),
    newWording: readable(pair.new.wording),
  });
}

const describeClause = ({ number, heading, wording }) => ({ clause: `${number}. ${heading}`, wording: readable(wording) });

return {
  document: documentInfo,
  compared: { old: describeVersion(oldVersion), new: describeVersion(newVersion) },
  clauseCounts: { old: before.clauses.length, new: after.clauses.length },
  changed,
  added: added.map(describeClause),
  dropped: dropped.map(describeClause),
  // The lines above the first clause, for example the parties or the date of the draft.
  titleLines:
    comparable(before.titleLines) === comparable(after.titleLines)
      ? "unchanged"
      : { old: before.titleLines, new: after.titleLines },
  unchangedClauses: unchanged.map((clause) => clause.heading),
  renumberedOnly: unchanged.filter((clause) => clause.oldNumber !== clause.newNumber),
};
