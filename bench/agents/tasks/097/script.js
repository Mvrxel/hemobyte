// ---- Find the two handbooks ----

const found = await tools.searchDocuments({ query: "handbook" });
const overview = found.map(({ id, title, folder, status, pages, updatedAt }) => ({ id, title, folder, status, pages, updatedAt }));

function pickHandbook(year, statusOrder) {
  // Words that do not make it a different document, unlike "summary" or "managers".
  const ordinaryWords = new Set(["the", "our", "staff", "employee", "handbook", "final", "draft", "version", "new", "old", year]);
  const extraWords = (title) =>
    title
      .toLowerCase()
      .split(/[^\p{L}\p{N}]+/u)
      .filter((word) => word && !ordinaryWords.has(word) && !/^v?\d$/.test(word)).length;
  return found
    .filter((doc) => new RegExp(`(?<!\\d)${year}(?!\\d)`).test(doc.title))
    .sort(
      (a, b) =>
        Number(/staff/i.test(b.title)) - Number(/staff/i.test(a.title)) ||
        extraWords(a.title) - extraWords(b.title) ||
        statusOrder.indexOf(a.status) - statusOrder.indexOf(b.status) ||
        b.updatedAt.localeCompare(a.updatedAt)
    )[0];
}

const oldInfo = pickHandbook("2024", ["current", "archived", "draft"]);
const newInfo = pickHandbook("2026", ["current", "draft", "archived"]);
if (!oldInfo || !newInfo) {
  return { error: `No handbook found for ${[!oldInfo && "2024", !newInfo && "2026"].filter(Boolean).join(" and ")}`, handbooksFound: overview };
}

const [oldDoc, newDoc] = await Promise.all([
  tools.getDocument({ id: oldInfo.id }),
  tools.getDocument({ id: newInfo.id }),
]);

// ---- Split into sections ----

function splitSections(text) {
  const lines = text.replace(/\r\n?/g, "\n").split("\n");
  let candidates = [];
  lines.forEach((line, index) => {
    const match = line.match(/^(\s*)(\d{1,3})\.\s+(\S.*?)\s*$/);
    if (match) candidates.push({ index, indented: match[1] !== "", number: Number(match[2]), title: match[3] });
  });

  // Numbered lists inside a section look like headings too. Three or more items directly below each other, counting from 1, are a list.
  const isDirectlyAfter = (a, b) => b.number === a.number + 1 && lines.slice(a.index + 1, b.index).every((line) => !line.trim());
  const listItems = new Set();
  for (let start = 0; start < candidates.length; start++) {
    if (candidates[start].number !== 1) continue;
    let end = start;
    while (end + 1 < candidates.length && isDirectlyAfter(candidates[end], candidates[end + 1])) end++;
    if (end - start >= 2) for (let i = start; i <= end; i++) listItems.add(candidates[i]);
  }
  candidates = candidates.filter((candidate) => !listItems.has(candidate));

  // Of the rest, take the rising row of numbers that looks most like headings.
  const best = [];
  candidates.forEach((candidate, i) => {
    let weight = 2;
    if (/[.;,:]$/.test(candidate.title)) weight -= 1.25;
    if (candidate.title.length > 60) weight -= 1;
    if (/^\p{Ll}/u.test(candidate.title)) weight -= 1;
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
  return headings.map((heading, i) => {
    const nextIndex = i + 1 < headings.length ? headings[i + 1].index : lines.length;
    const name = heading.title.toLowerCase().replace(/&/g, " and ").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
    const count = (seen.get(name) ?? 0) + 1;
    seen.set(name, count);
    return {
      key: `${name}#${count}`,
      number: heading.number,
      title: heading.title,
      body: lines.slice(heading.index + 1, nextIndex).join("\n").trim(),
    };
  });
}

const oldSections = splitSections(oldDoc.text);
const newSections = splitSections(newDoc.text);
if (oldSections.length === 0 || newSections.length === 0) {
  return {
    error: "Could not find numbered sections in both documents",
    sectionsIn2024: oldSections.length,
    sectionsIn2026: newSections.length,
    startOf2024: oldDoc.text.slice(0, 1500),
    startOf2026: newDoc.text.slice(0, 1500),
    handbooksFound: overview,
  };
}

// ---- Compare ----

// Without any white space, so that moved line breaks never count, not even in "part-time".
const comparable = (text) =>
  text
    .replace(/[\s\p{Cf}]+/gu, "")
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"');

// Puts the lines broken at the page width back together and keeps paragraphs and list items.
const readable = (text) =>
  text
    .split(/\n\s*\n/)
    .map((paragraph) =>
      paragraph
        .replace(/(\p{L})-\n\s*(?=\p{L})/gu, "$1-")
        .replace(/[ \t]*\n(?!\s*(?:[-*•–]|\(?\w{1,2}[.)])\s)\s*/g, " ")
        .trim()
    )
    .filter(Boolean)
    .join("\n\n");

// "see section 7" becomes "see section <title>", to recognise references that only moved with the numbering.
function withSectionNames(text, sections) {
  const names = new Map(sections.map((section) => [section.number, section.key]));
  return text.replace(/\b(sections?)\s+(\d+)\b/gi, (whole, word, number) =>
    names.has(Number(number)) ? `${word} <${names.get(Number(number))}>` : whole
  );
}

const oldByKey = new Map(oldSections.map((section) => [section.key, section]));
const newByKey = new Map(newSections.map((section) => [section.key, section]));

const newOnes = newSections.filter((section) => !oldByKey.has(section.key));
const goneOnes = oldSections.filter((section) => !newByKey.has(section.key));

const differentWording = [];
const sameWording = [];
for (const section of newSections) {
  const before = oldByKey.get(section.key);
  if (!before) continue;
  if (comparable(before.body) === comparable(section.body)) {
    sameWording.push(section.title);
    continue;
  }
  differentWording.push({
    title: section.title,
    numberIn2024: before.number,
    numberIn2026: section.number,
    onlySectionReferencesRenumbered:
      comparable(withSectionNames(before.body, oldSections)) === comparable(withSectionNames(section.body, newSections)),
    oldText: readable(before.body),
    newText: readable(section.body),
  });
}

// A section that is "gone" and a "new" one with much the same text have probably just been given another title.
const wordsOf = (text) => new Set(text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []);
const possiblyRenamed = [];
for (const before of goneOnes) {
  const oldWords = wordsOf(before.body);
  for (const after of newOnes) {
    const newWords = wordsOf(after.body);
    const shared = [...oldWords].filter((word) => newWords.has(word)).length;
    const similarity = oldWords.size + newWords.size === 0 ? 0 : (2 * shared) / (oldWords.size + newWords.size);
    if (similarity >= 0.65) {
      possiblyRenamed.push({ oldTitle: before.title, newTitle: after.title, similarityPercent: Math.round(similarity * 100) });
    }
  }
}

const describe = ({ number, title, body }) => ({ number, title, text: readable(body) });
const describeDocument = ({ id, title, folder, status, updatedAt }) => ({ id, title, folder, status, updatedAt });

return {
  compared: { old: describeDocument(oldInfo), new: describeDocument(newInfo) },
  otherHandbooksFound: overview.filter((doc) => doc.id !== oldInfo.id && doc.id !== newInfo.id),
  sectionCounts: { in2024: oldSections.length, in2026: newSections.length },
  newSections: newOnes.map(describe),
  goneSections: goneOnes.map(describe),
  possiblyRenamed,
  differentWording,
  sameWording,
};
