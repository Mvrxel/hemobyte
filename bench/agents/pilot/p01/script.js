const repo = "storefront-web";

const { releases } = await tools.listReleases({ repo });
// The 4.11 release itself, not a later patch such as 4.11.1 and not a release candidate.
const release = releases.find((r) => /(^|[^\d.])4\.11(\.0)?$/.test(r.tag.trim()));
if (!release) {
  return {
    problem: "No 4.11 release found",
    latestReleases: releases.slice(0, 20).map(({ tag, publishedAt }) => ({ tag, publishedAt })),
  };
}
const since = Date.parse(release.publishedAt);

// The list is ordered by creation, and an old pull request can be merged late, so every page counts.
const pullRequests = [];
let page = 1;
while (page) {
  const result = await tools.listPullRequests({ repo, state: "merged", base: "main", page });
  pullRequests.push(...result.pullRequests);
  page = result.nextPage;
}
const merged = pullRequests
  .filter((pr) => pr.mergedAt && Date.parse(pr.mergedAt) > since)
  .sort((a, b) => Date.parse(a.mergedAt) - Date.parse(b.mergedAt));

const keys = [...new Set(merged.map((pr) => pr.ticketKey).filter(Boolean))];
const batches = [];
for (let i = 0; i < keys.length; i += 50) batches.push(keys.slice(i, i + 50));
const answers = await Promise.all(batches.map((batch) => tools.getTickets({ keys: batch })));
const tickets = new Map(answers.flatMap((a) => a.tickets).map((t) => [t.key, t]));

const signedOff = new Set(["passed", "not_needed"]);
const describe = (pr) => ({ number: pr.number, title: pr.title, author: pr.author, url: pr.url });

return {
  since: { tag: release.tag, publishedAt: release.publishedAt },
  mergedSinceThen: merged.length,
  notSignedOff: merged
    .filter((pr) => tickets.has(pr.ticketKey) && !signedOff.has(tickets.get(pr.ticketKey).qa.status))
    .map((pr) => {
      const ticket = tickets.get(pr.ticketKey);
      return {
        ...describe(pr),
        ticket: ticket.key,
        ticketTitle: ticket.title,
        priority: ticket.priority,
        qaStatus: ticket.qa.status,
        tester: ticket.qa.tester ?? "nobody assigned",
      };
    }),
  withoutTicket: merged.filter((pr) => !pr.ticketKey).map(describe),
  ticketNotFound: merged
    .filter((pr) => pr.ticketKey && !tickets.has(pr.ticketKey))
    .map((pr) => ({ ...describe(pr), ticket: pr.ticketKey })),
};
