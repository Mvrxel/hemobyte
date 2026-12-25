const CHANNEL = "unit-b4";
const NAMES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
const numberOf = (emoji) => NAMES.indexOf(emoji.replace(/^keycap_/, ""));

const [mine, members] = await Promise.all([
  tools.searchMessages({ channelName: CHANNEL, onlyMine: true, limit: 200 }),
  tools.listChannelMembers({ channelName: CHANNEL }),
]);

// Find the poll: my message since the start of last week that looks most like it.
const marker = /([0-9])️?⃣|\u{1F51F}|:(zero|one|two|three|four|five|six|seven|eight|nine|ten|keycap_ten):/gu;
const recent = mine.filter((m) => Date.parse(m.postedAt) >= Date.parse("2026-11-01T00:00:00Z"));
const scored = recent
  .map((m) => {
    const hasNumberVotes = m.reactions.some((r) => numberOf(r.emoji) >= 0);
    const aboutChristmas = /christmas|x-?mas/i.test(m.text);
    const aboutLunch = /lunch/i.test(m.text);
    const lastWeek = Date.parse(m.postedAt) < Date.parse("2026-11-09T00:00:00Z");
    const score =
      (hasNumberVotes ? 3 : 0) +
      (aboutChristmas ? 2 : 0) +
      (aboutLunch ? 2 : 0) +
      ([...m.text.matchAll(marker)].length ? 2 : 0) +
      (/\b(day|mon|tue|wed|thu|fri|sat|sun)/i.test(m.text) ? 1 : 0) +
      (lastWeek ? 1 : 0);
    return { m, score, possible: hasNumberVotes || aboutChristmas || aboutLunch };
  })
  .filter((s) => s.possible)
  .sort((a, b) => b.score - a.score || Date.parse(b.m.postedAt) - Date.parse(a.m.postedAt));

if (!scored.length) {
  return {
    error: "No message about the Christmas lunch found among my messages in the channel since last week.",
    myRecentMessages: recent.slice(0, 20).map((m) => ({ postedAt: m.postedAt, text: m.text })),
  };
}
const poll = scored[0].m;

// Read which number stands for which day. The label can stand after or before the emoji.
const readLabels = (text) => {
  const marks = [...text.matchAll(marker)].map((m) => ({
    number: m[1] !== undefined ? Number(m[1]) : m[2] ? numberOf(m[2]) : 10,
    start: m.index,
    end: m.index + m[0].length,
  }));
  const clean = (s) => s.replace(/^[\s:=–—\-,.;|)]+|[\s:=–—\-,;|(]+$/g, "");
  const collect = (labelOf) => {
    const labels = new Map();
    marks.forEach((mark, i) => {
      const label = clean(labelOf(mark, i));
      if (/[\p{L}\d]/u.test(label) && !labels.has(mark.number)) labels.set(mark.number, label);
    });
    return labels;
  };
  const after = collect((mark, i) => text.slice(mark.end, i + 1 < marks.length ? marks[i + 1].start : text.length).split("\n")[0]);
  const before = collect((mark, i) => text.slice(i ? marks[i - 1].end : 0, mark.start).split("\n").pop());
  if (marks.length) return before.size > after.size ? before : after;

  const plain = new Map();
  for (const m of text.matchAll(/^\s*(\d{1,2})\s*[.):=–-]\s*(\S.*)$/gm)) {
    if (Number(m[1]) <= 10 && !plain.has(Number(m[1]))) plain.set(Number(m[1]), m[2].trim());
  }
  return plain;
};
const labels = readLabels(poll.text);

const me = poll.author.id;
const memberById = new Map(members.map((m) => [m.id, m]));
const isBot = (id) => memberById.has(id) && memberById.get(id).isBot;
const nameOf = (id) => (memberById.has(id) ? memberById.get(id).displayName : `${id} (no longer in the channel)`);

const votersByNumber = new Map([...labels.keys()].map((n) => [n, new Set()]));
for (const r of poll.reactions) {
  const n = numberOf(r.emoji);
  if (n < 0) continue;
  if (!votersByNumber.has(n)) votersByNumber.set(n, new Set());
  for (const id of r.userIds) if (!isBot(id)) votersByNumber.get(n).add(id);
}

const numbers = [...votersByNumber.keys()].sort((a, b) => a - b);
const voted = new Set(numbers.flatMap((n) => [...votersByNumber.get(n)]));

const notVoted = members
  .filter((m) => !m.isBot && m.id !== me && !voted.has(m.id))
  .map((m) => {
    const other = poll.reactions.filter((r) => r.userIds.includes(m.id)).map((r) => r.emoji);
    return other.length ? { name: m.displayName, reactedOnlyWith: other } : { name: m.displayName };
  })
  .sort((a, b) => a.name.localeCompare(b.name));

return {
  poll: { postedAt: poll.postedAt, text: poll.text, replies: poll.replyCount },
  options: numbers.map((n) => {
    const voters = [...votersByNumber.get(n)];
    return {
      number: n,
      day: labels.get(n) || null,
      votes: voters.length,
      votesWithoutMine: voters.filter((id) => id !== me).length,
      voters: voters.map(nameOf),
    };
  }),
  // If true, I probably only put the numbers there for the others to click on.
  iReactedToEveryOption: numbers.length > 1 && numbers.every((n) => votersByNumber.get(n).has(me)),
  iHaveVoted: voted.has(me),
  peopleWhoVoted: voted.size,
  notVotedYet: notVoted,
  otherMessagesThatCouldBeThePoll: scored
    .slice(1)
    .filter((s) => s.m.reactions.some((r) => numberOf(r.emoji) >= 0))
    .map((s) => ({ postedAt: s.m.postedAt, text: s.m.text })),
};
