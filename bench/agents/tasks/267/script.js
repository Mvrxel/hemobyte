const FROM = "2025-06-10";
const TO = "2026-06-10";
const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const { newsletters } = await tools.listNewsletters({});
const plain = (name) => name.trim().toLowerCase().replace(/\s+/g, " ");
let matching = newsletters.filter((n) => plain(n.name) === "export news");
if (!matching.length) matching = newsletters.filter((n) => plain(n.name).includes("export news"));
if (!matching.length) {
  return { error: "No newsletter called Export News found.", newsletters: newsletters.map((n) => n.name) };
}

const results = [];
for (const newsletter of matching) {
  const { issues } = await tools.listIssues({ newsletterId: newsletter.id });

  // sendAt carries our local offset, so its first ten characters are the local day.
  const sent = issues
    .filter((i) => i.status === "sent" && i.sendAt !== null)
    .map((i) => ({ ...i, day: i.sendAt.slice(0, 10) }))
    .filter((i) => i.day >= FROM && i.day <= TO);

  const rows = WEEKDAYS.map((weekday) => ({ weekday, issues: 0, delivered: 0, opens: 0 }));
  for (const issue of sent) {
    const row = rows[(new Date(issue.day + "T00:00:00Z").getUTCDay() + 6) % 7];
    row.issues += 1;
    row.delivered += issue.delivered;
    row.opens += issue.uniqueOpens;
  }

  const rate = (r) => (r.delivered ? r.opens / r.delivered : null);
  const percent = (r) => (r.delivered ? Math.round((r.opens / r.delivered) * 1000) / 10 : null);
  const ranked = rows.filter((r) => r.delivered > 0).sort((a, b) => rate(b) - rate(a));
  const all = rows.reduce((t, r) => ({ delivered: t.delivered + r.delivered, opens: t.opens + r.opens }), { delivered: 0, opens: 0 });

  results.push({
    newsletter: newsletter.name,
    language: newsletter.language,
    bestWeekday: ranked.length
      ? { weekday: ranked[0].weekday, openRatePercent: percent(ranked[0]), issues: ranked[0].issues }
      : null,
    weekdays: rows.map((r) => ({
      weekday: r.weekday,
      issues: r.issues,
      delivered: r.delivered,
      opens: r.opens,
      openRatePercent: percent(r),
    })),
    allIssues: { issues: sent.length, openRatePercent: percent(all) },
    // These may still collect opens, which pulls their weekday down a little.
    sentInTheLastTwoDays: sent
      .filter((i) => i.day >= "2026-06-08")
      .map((i) => ({ subject: i.subject, sendAt: i.sendAt, delivered: i.delivered, opens: i.uniqueOpens })),
  });
}

return { period: { from: FROM, to: TO }, results };
