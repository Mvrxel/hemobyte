const EVENT_DATE = "2026-05-22"; // "this Friday"
const plain = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

// Applies each test only while several candidates are left, and only if it leaves something over.
const narrow = (list, ...tests) =>
  tests.reduce((left, test) => {
    if (left.length < 2) return left;
    const hits = left.filter(test);
    return hits.length > 0 ? hits : left;
  }, list);

// 2 = labelled with this school year, 1 = no clear label, 0 = labelled with another year
const yearFit = (name) => {
  const range = name.match(/(?:20)?(\d\d)\s*[-–—\/]\s*(?:20)?(\d\d)(?!\d)/);
  if (range && Number(range[2]) === Number(range[1]) + 1) return range[1] === "25" ? 2 : 0;
  const single = name.match(/\b20(\d\d)\b/);
  if (single && single[1] === "26") return 2;
  if (single && Number(single[1]) < 25) return 0;
  return 1;
};

const [{ sheets }, { groups }] = await Promise.all([
  tools.listSignupSheets({}),
  tools.listGroups({}),
]);

// Find the sign-up sheet
const isPotluck = (s) => /pot[\s-]?luck/.test(plain(s.title));
const isAlvarez = (x) => plain(x.title ?? x.name).includes("alvarez");
const sheetMatches = narrow(
  sheets.filter(
    (s) =>
      s.date === EVENT_DATE &&
      (isPotluck(s) || (isAlvarez(s) && /year|party|picnic|lunch|celebration/.test(plain(s.title)))),
  ),
  isAlvarez,
  isPotluck,
);

// Find this year's class parents group
const parentGroups = groups.filter(
  (g) => !g.archived && yearFit(g.name) > 0 && /parent|famil/.test(plain(g.name)),
);
const alvarezGroups = parentGroups.filter(isAlvarez);
const groupMatches = narrow(
  alvarezGroups.length > 0
    ? alvarezGroups
    : parentGroups.filter(
        (g) =>
          /class|room|grade|kinder|\b\d[a-z]\b/.test(plain(g.name)) &&
          !/\b(mr|mrs|ms|miss|mx|dr)\b/.test(plain(g.name)),
      ),
  (g) => yearFit(g.name) === 2,
  (g) => plain(g.name).includes("class"),
);

// A message cannot be edited afterwards, so post only if both are clear.
if (sheetMatches.length !== 1 || groupMatches.length !== 1) {
  return {
    posted: false,
    reason: [
      sheetMatches.length !== 1 ? `${sheetMatches.length} sign-up sheets match` : null,
      groupMatches.length !== 1 ? `${groupMatches.length} groups match` : null,
    ].filter(Boolean),
    matchingSheets: sheetMatches,
    matchingGroups: groupMatches,
    allSheetsFromThisWeekOn: sheets.filter((s) => s.date >= "2026-05-18"),
    allGroups: groups,
  };
}

const group = groupMatches[0];
const sheet = await tools.getSignupSheet({ sheetId: sheetMatches[0].id });

if (sheet.items.length === 0) {
  return { posted: false, reason: ["The sign-up sheet has no items"], sheet };
}

const items = sheet.items.map((it) => {
  const people = new Map();
  for (const s of it.signups) {
    if (s.status === "active") people.set(s.name, (people.get(s.name) ?? 0) + s.quantity);
  }
  const covered = [...people.values()].reduce((sum, q) => sum + q, 0);
  return {
    item: it.item,
    needed: it.needed,
    covered,
    missing: Math.max(0, it.needed - covered),
    people: [...people].map(([name, quantity]) => ({ name, quantity })),
  };
});

const time12 = (t) => {
  const [h, m] = t.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
};

const itemLines = items.map((it) => {
  const who = it.people.map((p) =>
    it.needed > 1 || p.quantity > 1 ? `${p.name} (${p.quantity})` : p.name,
  );
  return `• ${it.item}: ${who.length > 0 ? who.join(", ") : "nobody yet"}`;
});

const missing = items.filter((it) => it.missing > 0);
const closing =
  missing.length > 0
    ? [
        "What we still need:",
        ...missing.map((it) => `• ${it.item}: ${it.missing}`),
        "",
        "If you can help with any of these, please let me know. Thank you, and see you Friday!",
      ]
    : ["Everything on the list is covered. Thank you all, and see you Friday!"];

const text = [
  "Hi everyone! The end-of-year potluck for Ms. Alvarez's class is this Friday.",
  "",
  `When: Friday, May 22, ${time12(sheet.startTime)} to ${time12(sheet.endTime)}`,
  `Where: ${sheet.location}`,
  "",
  "Who is bringing what:",
  ...itemLines,
  "",
  ...closing,
  "",
  "Jenna",
].join("\n");

const { messageId } = await tools.postMessage({ groupId: group.id, text });

return {
  posted: true,
  messageId,
  group: { name: group.name, memberCount: group.memberCount },
  sheet: { title: sheet.title, date: sheet.date, status: sheet.status },
  text,
  commentsNotInMessage: sheet.items.flatMap((it) =>
    it.signups
      .filter((s) => s.status === "active" && s.comment)
      .map((s) => ({ item: it.item, name: s.name, comment: s.comment })),
  ),
};
