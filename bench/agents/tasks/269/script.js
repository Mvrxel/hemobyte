const [{ documents: templates }, { documents: fromTessaro }] = await Promise.all([
  tools.listDocuments({ category: "nda", origin: "template", status: "current" }),
  tools.listDocuments({ counterparty: "Tessaro", origin: "received" }),
]);

const newestFirst = (a, b) => Date.parse(b.uploadedAt) - Date.parse(a.uploadedAt);
const isMutual = (d) => /mutual|bilateral|two-way/i.test(`${d.title} ${d.fileName}`);
const isNda = (d) => d.category === "nda" || /\bnda\b|non-?\s?disclosure|confidentiality/i.test(`${d.title} ${d.fileName}`);
// Keeps the narrower list unless it is empty.
const prefer = (list, test) => (list.some(test) ? list.filter(test) : list);
const describe = (d) => ({ title: d.title, fileName: d.fileName, uploadedAt: d.uploadedAt, status: d.status, counterparty: d.counterparty });

const received = prefer(prefer(fromTessaro.filter(isNda), (d) => d.status === "current"), isMutual).sort(newestFirst);
const standards = prefer(templates, isMutual).sort(newestFirst);
if (!received.length || !standards.length) {
  return {
    error: received.length ? "No current NDA template found." : "No NDA received from Tessaro found.",
    receivedFromTessaro: fromTessaro.map(describe),
    ndaTemplates: templates.map(describe),
  };
}

const tidy = (s) => s.replace(/[­​-‍⁠﻿]/g, "").replace(/\s+/g, " ").trim();
const bare = (s) => tidy(s).replace(/ /g, "");
const plainMarks = (s) => s.replace(/[“”„«»]/g, '"').replace(/[‘’‚`´]/g, "'").replace(/[‐‑–—]/g, "-");

const load = async (info) => {
  const { text } = await tools.getDocumentText({ documentId: info.id });
  const intro = [];
  const clauses = [];
  for (const line of text.split(/\r\n|\r|\n/)) {
    const h = line.match(/^\s*(\d+)\.(?!\d)\s*(\S.*?)\s*$/);
    if (h) clauses.push({ number: Number(h[1]), heading: tidy(h[2]), lines: [] });
    else (clauses.length ? clauses[clauses.length - 1].lines : intro).push(line);
  }
  const byKey = new Map();
  const keyByNumber = new Map();
  for (const c of clauses) {
    c.text = tidy(c.lines.join("\n"));
    c.key = bare(plainMarks(c.heading)).toLowerCase().replace(/[.:;]+$/, "");
    while (byKey.has(c.key)) c.key += "#";
    byKey.set(c.key, c);
    keyByNumber.set(c.number, c.key);
  }
  return { info, intro: tidy(intro.join("\n")), clauses, byKey, keyByNumber };
};

const theirs = await load(received[0]);
const loaded = await Promise.all(standards.map(load));
// If there are several current templates, take the one that shares the most headings with their version.
const shared = (doc) => doc.clauses.filter((c) => theirs.byKey.has(c.key)).length;
let ours = loaded[0];
for (const doc of loaded) if (shared(doc) > shared(ours)) ours = doc;
if (!ours.clauses.length || !theirs.clauses.length) {
  return { error: "No numbered clauses found in one of the documents.", ours: describe(ours.info), theirs: describe(theirs.info) };
}

// Replaces "clause 7" by the heading of clause 7, so that shifted numbers don't count as a change.
const withHeadings = (text, doc) =>
  bare(
    text.replace(/\b(clauses?|sections?|articles?|paragraphs?)\s+(\d+)/gi, (all, word, n) =>
      doc.keyByNumber.has(Number(n)) ? `${word} <${doc.keyByNumber.get(Number(n))}>` : all
    )
  );

const differing = [];
const onlyReferenceNumbers = [];
const used = new Set();
let identical = 0;

const leftoverTheirs = theirs.clauses.filter((c) => !ours.byKey.has(c.key));
for (const our of ours.clauses) {
  let their = theirs.byKey.get(our.key);
  let change = "wording changed";
  if (!their) {
    // Same wording under a new heading
    their = leftoverTheirs.find((c) => !used.has(c) && our.text && bare(c.text) === bare(our.text));
    change = "only the heading changed";
  }
  if (!their) {
    differing.push({ heading: our.heading, change: "missing in their version", ourNumber: our.number, theirNumber: null, ourWording: our.text, theirWording: null });
    continue;
  }
  used.add(their);
  const row = { heading: our.heading, change, ourNumber: our.number, theirNumber: their.number, ourWording: our.text, theirWording: their.text };
  if (their.key !== our.key) {
    differing.push({ ...row, theirHeading: their.heading });
  } else if (bare(our.text) === bare(their.text)) {
    identical++;
  } else if (withHeadings(our.text, ours) === withHeadings(their.text, theirs)) {
    onlyReferenceNumbers.push(row);
  } else {
    if (plainMarks(bare(our.text)) === plainMarks(bare(their.text))) row.change = "only the style of quotation marks or dashes";
    differing.push(row);
  }
}
for (const their of theirs.clauses) {
  if (used.has(their)) continue;
  differing.push({ heading: their.heading, change: "added by them", ourNumber: null, theirNumber: their.number, ourWording: null, theirWording: their.text });
}

return {
  ourDocument: describe(ours.info),
  theirDocument: describe(theirs.info),
  differingClauses: differing,
  // The same clause is meant, only its number has shifted.
  clausesWhereOnlyReferenceNumbersShifted: onlyReferenceNumbers,
  identicalClauses: identical,
  clauseCount: { ours: ours.clauses.length, theirs: theirs.clauses.length },
  titleAndParties: bare(ours.intro) === bare(theirs.intro) ? "identical" : { ours: ours.intro, theirs: theirs.intro },
  otherCandidates: {
    receivedFromTessaro: fromTessaro.filter((d) => d.id !== theirs.info.id).map(describe),
    ndaTemplates: templates.filter((d) => d.id !== ours.info.id).map(describe),
  },
};
