// Next week is Monday 23 to Sunday 29 March in each market's local time. The tool filters by UTC day,
// so fetch one day more on both sides and filter by local day below.
const firstDay = "2026-03-23";
const lastDay = "2026-03-29";

async function listAllPosts() {
  const posts = [];
  let cursor = null;
  do {
    const result = await tools.listPosts({ from: "2026-03-22", to: "2026-03-30", cursor });
    posts.push(...result.posts);
    cursor = result.nextCursor;
  } while (cursor !== null);
  return posts;
}

const [{ markets }, posts] = await Promise.all([tools.listMarkets({}), listAllPosts()]);

const marketsByCode = new Map(
  markets.map((market) => [
    market.code,
    {
      market,
      format: new Intl.DateTimeFormat("en-GB", {
        timeZone: market.timeZone,
        hourCycle: "h23",
        weekday: "long",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      }),
    },
  ])
);

let checked = 0;
const outsideHours = [];
const unknownMarket = [];
for (const post of posts) {
  if (post.status !== "scheduled") continue;
  const entry = marketsByCode.get(post.marketCode);
  if (!entry) {
    unknownMarket.push({ marketCode: post.marketCode, scheduledAtUtc: post.scheduledAt, text: post.text });
    continue;
  }
  const p = {};
  for (const { type, value } of entry.format.formatToParts(new Date(post.scheduledAt))) p[type] = value;
  const localDate = `${p.year}-${p.month}-${p.day}`;
  const localTime = `${p.hour}:${p.minute}:${p.second}`;
  if (localDate < firstDay || localDate > lastDay) continue;
  checked += 1;
  const tooEarly = localTime < "08:00:00";
  const tooLate = localTime > "21:00:00";
  if (!tooEarly && !tooLate) continue;
  outsideHours.push({
    market: entry.market.name,
    localDay: `${p.weekday} ${localDate}`,
    localTime: localTime.slice(0, 5),
    problem: tooEarly ? "before 08:00" : "after 21:00",
    network: post.network,
    text: post.text,
    teamEmail: entry.market.contactEmail,
    scheduledAt: post.scheduledAt,
  });
}

// Grouped by market, because each team gets its own request.
outsideHours.sort(
  (a, b) => a.market.localeCompare(b.market) || Date.parse(a.scheduledAt) - Date.parse(b.scheduledAt)
);

return {
  scheduledPostsChecked: checked,
  outsideHours: outsideHours.map(({ scheduledAt, ...row }) => row),
  unknownMarket,
};
