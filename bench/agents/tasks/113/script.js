const SENT_VERSION = 3;

const { documents } = await tools.searchDocuments({ query: "agenda market surveillance" });

const isForMeeting = (title) => {
  const years = title.match(/\b20\d\d\b/g) ?? [];
  if (years.length > 0 && !years.includes("2026")) return false;
  return (/\b11(th)?\b/i.test(title) && /\bjune?\b/i.test(title)) || /2026-06-11|\b11[./]0?6\b/.test(title);
};

let agendas = documents.filter((doc) => isForMeeting(doc.title));
const ofWorkingGroup = agendas.filter((doc) => /working group|\bWG\b/i.test(doc.title));
if (ofWorkingGroup.length > 0) agendas = ofWorkingGroup;
// Only a document with at least three versions can be the one that was mailed out as version 3.
const candidates = agendas.filter((doc) => doc.currentVersion >= SENT_VERSION);
if (candidates.length === 0) {
  return {
    problem: "No agenda for 11 June with a version 3 found",
    found: documents.map(({ title, folder, currentVersion, updatedAt }) => ({ title, folder, currentVersion, updatedAt })),
  };
}

const tidy = (text) => text.replace(/\s+/g, " ").trim();
const toKey = (text) =>
  text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();

const parseAgenda = (text) => {
  const items = [];
  const otherLines = [];
  for (const line of text.split(/\r?\n/)) {
    const match = line.match(
      /^\s*(\d{1,2})[:.](\d{2})(?!\.?\d)\s*(?:(?:[-‐-―−]|to\b)\s*(\d{1,2})[:.](\d{2})(?!\d))?(.*)$/i
    );
    if (!match) {
      if (tidy(line)) otherLines.push(tidy(line));
      continue;
    }
    const [, startHour, startMinute, endHour, endMinute, rest] = match;
    const start = `${startHour.padStart(2, "0")}:${startMinute}`;
    const time = endHour === undefined ? start : `${start}–${endHour.padStart(2, "0")}:${endMinute}`;
    const details = tidy(rest).replace(/^[:\-‐-―\s]+/, "");
    // The speaker is in the last pair of brackets, at the end of the line.
    const withSpeaker = details.match(/^(.*?)\s*\(((?:[^()]|\([^()]*\))*)\)[\s.;,]*$/);
    const title = withSpeaker ? withSpeaker[1] : details;
    const speaker = withSpeaker ? tidy(withSpeaker[2]) || null : null;
    items.push({
      time,
      title,
      speaker,
      titleKey: toKey(title.replace(/^\d+(?:\.\d+)*[.)]\s+/, "")),
      speakerKey: speaker === null ? "" : toKey(speaker),
    });
  }
  return { items, otherLines };
};

const show = ({ time, title, speaker }) => ({ time, title, speaker });

const wordOverlap = (a, b) => {
  const wordsA = new Set(a.split(" "));
  const wordsB = new Set(b.split(" "));
  const common = [...wordsA].filter((word) => wordsB.has(word)).length;
  return common / Math.max(wordsA.size, wordsB.size);
};

const compare = async (doc) => {
  const [sent, current] = await Promise.all([
    tools.getDocumentText({ documentId: doc.id, version: SENT_VERSION }),
    tools.getDocumentText({ documentId: doc.id }),
  ]);
  const before = parseAgenda(sent.text);
  const after = parseAgenda(current.text);

  // Pair the items by title. Titles such as "Coffee break" can occur more than once, so the closest matches go first.
  const pairs = [];
  let dropped = [...before.items];
  const added = [...after.items];
  const pairUp = (isMatch) => {
    dropped = dropped.filter((old) => {
      const index = added.findIndex((now) => old.titleKey === now.titleKey && isMatch(old, now));
      if (index === -1) return true;
      pairs.push({ old, now: added[index] });
      added.splice(index, 1);
      return false;
    });
  };
  pairUp((old, now) => old.time === now.time && old.speakerKey === now.speakerKey);
  pairUp((old, now) => old.time === now.time);
  pairUp((old, now) => old.speakerKey === now.speakerKey);
  pairUp(() => true);

  const changed = pairs
    .map(({ old, now }) => ({
      title: now.title,
      timeChanged: old.time !== now.time,
      speakerChanged: old.speakerKey !== now.speakerKey,
      old: { time: old.time, speaker: old.speaker },
      new: { time: now.time, speaker: now.speaker },
    }))
    .filter((item) => item.timeChanged || item.speakerChanged)
    .sort((a, b) => a.new.time.localeCompare(b.new.time));

  // Dropped and new items that may be the same item under another title
  const possiblyRenamed = dropped.flatMap((old) =>
    added
      .filter(
        (now) =>
          (old.speakerKey !== "" && old.speakerKey === now.speakerKey && old.time === now.time) ||
          wordOverlap(old.titleKey, now.titleKey) >= 0.6
      )
      .map((now) => ({ old: show(old), new: show(now) }))
  );

  const linesBefore = new Set(before.otherLines.map(toKey));
  const linesAfter = new Set(after.otherLines.map(toKey));

  return {
    title: doc.title,
    folder: doc.folder,
    sentVersion: { version: sent.version, savedAt: sent.savedAt, itemCount: before.items.length },
    currentVersion: {
      version: current.version,
      savedBy: current.savedBy,
      savedAt: current.savedAt,
      itemCount: after.items.length,
    },
    newItems: added.map(show),
    droppedItems: dropped.map(show),
    changedItems: changed,
    possiblyRenamed,
    headingsAndNotes: {
      added: after.otherLines.filter((line) => !linesBefore.has(toKey(line))),
      removed: before.otherLines.filter((line) => !linesAfter.has(toKey(line))),
    },
  };
};

// Normally this is one document. If several titles fit, each is compared so that none is overlooked.
return { agendas: await Promise.all(candidates.map(compare)) };
