const FROM = "2026-05-01";
const TO = "2026-05-31";
const MIN_VOTES = 20;
const REASONS = {
  hard_to_understand: "hard to understand",
  information_missing: "information missing",
  outdated: "outdated",
  link_broken: "broken link",
  other: "other",
};

const listAllFeedback = async () => {
  const byId = new Map();
  let cursor = null;
  do {
    const result = await tools.listFeedback(cursor ? { from: FROM, to: TO, cursor } : { from: FROM, to: TO });
    for (const vote of result.feedback) byId.set(vote.id, vote);
    cursor = result.nextCursor;
  } while (cursor);
  return [...byId.values()];
};

const [{ pages }, votes, { channels }] = await Promise.all([
  tools.listPages({}),
  listAllFeedback(),
  tools.listChannels({}),
]);

// Withdrawn pages count too: people voted on them last month.
const areaOfPage = new Map(pages.map((p) => [p.id, p.topicArea]));

const areas = new Map();
let votesWithoutPage = 0;
for (const vote of votes) {
  const name = areaOfPage.get(vote.pageId);
  if (name === undefined) {
    votesWithoutPage++;
    continue;
  }
  if (!areas.has(name)) areas.set(name, { name, votes: 0, no: 0, reasons: new Map() });
  const area = areas.get(name);
  area.votes++;
  if (!vote.helpful) {
    area.no++;
    if (vote.reason) area.reasons.set(vote.reason, (area.reasons.get(vote.reason) ?? 0) + 1);
  }
}

const topReason = (area) => {
  if (area.reasons.size === 0) return "no reason given";
  const most = Math.max(...area.reasons.values());
  const names = [...area.reasons].filter(([, n]) => n === most).map(([reason]) => REASONS[reason] ?? reason);
  return names.length === 1 ? `${names[0]} (${most}x)` : `${names.join(" / ")} (${most}x each)`;
};

const all = [...areas.values()];
const ranked = all
  .filter((a) => a.votes >= MIN_VOTES)
  .sort((a, b) => b.no / b.votes - a.no / a.votes || b.votes - a.votes || a.name.localeCompare(b.name))
  .map((a) => ({
    area: a.name,
    votes: a.votes,
    noPercent: Math.round((100 * a.no) / a.votes),
    topReason: topReason(a),
  }));
const skipped = all.filter((a) => a.votes < MIN_VOTES).map((a) => ({ area: a.name, votes: a.votes }));

const details = { ranked, skipped, votesWithoutPage, totalVotes: votes.length };

if (ranked.length === 0) {
  return { posted: false, problem: `No topic area had ${MIN_VOTES} or more votes in May 2026.`, ...details };
}

const text = [
  '"Was this page helpful?" votes in May 2026',
  'By topic area, highest share of "no" first:',
  "",
  ...ranked.map(
    (a, i) => `${i + 1}. ${a.area}: ${a.votes} votes, ${a.noPercent}% "no", most frequent reason: ${a.topReason}`
  ),
  ...(skipped.length ? ["", `Areas with fewer than ${MIN_VOTES} votes are not listed.`] : []),
].join("\n");

const channel = channels.find((c) => c.name.toLowerCase() === "web-team" && !c.archived);
if (!channel) {
  return {
    posted: false,
    problem: "There is no active channel called #web-team.",
    similarChannels: channels
      .filter((c) => /web/i.test(c.name))
      .map((c) => ({ name: c.name, archived: c.archived })),
    text,
    ...details,
  };
}

try {
  const { messageId } = await tools.postMessage({ channelId: channel.id, text });
  return { posted: true, channel: `#${channel.name}`, messageId, text, skipped, votesWithoutPage };
} catch (e) {
  return { posted: false, problem: `Posting failed: ${String(e?.message ?? e)}`, text, ...details };
}
