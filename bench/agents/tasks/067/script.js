const saturday = "2026-05-16";
const events = await tools.listEvents({ from: saturday, to: saturday });

let tournaments = events.filter((e) => e.type === "tournament" && e.status === "planned");
if (tournaments.length > 1) {
  const atHome = tournaments.filter((e) => e.homeOrAway === "home");
  if (atHome.length > 0) tournaments = atHome;
}
if (tournaments.length !== 1) {
  return {
    message: null,
    reason: tournaments.length === 0 ? "No planned tournament this Saturday" : "More than one tournament this Saturday",
    events,
  };
}
const tournament = tournaments[0];

const jobs = (await tools.listHelperJobs({ eventId: tournament.id }))
  .map((job) => ({ ...job, helpers: job.helpers.filter((h) => h.status === "signed_up") }))
  .sort(
    (a, b) =>
      a.startsAt.localeCompare(b.startsAt) || a.endsAt.localeCompare(b.endsAt) || a.title.localeCompare(b.title),
  );
if (jobs.length === 0) {
  return { message: null, reason: "The tournament has no helper jobs yet", tournament };
}

// First names only. If two people share one, the initial of the surname tells them apart.
const nameParts = (helper) => helper.name.trim().split(/\s+/);
const membersByFirstName = new Map();
for (const helper of jobs.flatMap((job) => job.helpers)) {
  const [first] = nameParts(helper);
  if (!membersByFirstName.has(first)) membersByFirstName.set(first, new Set());
  membersByFirstName.get(first).add(helper.memberId);
}
function shortName(helper) {
  const parts = nameParts(helper);
  const shared = membersByFirstName.get(parts[0]).size > 1;
  return shared && parts.length > 1 ? `${parts[0]} ${parts.at(-1)[0]}.` : parts[0];
}

const jobLines = jobs.map((job) => {
  const names = job.helpers.map(shortName).join(", ") || "nobody yet";
  return `${job.startsAt}–${job.endsAt} ${job.title}: ${names}`;
});

const gaps = jobs
  .map((job) => ({ job, missing: job.peopleNeeded - job.helpers.length }))
  .filter(({ missing }) => missing > 0);
const gapLines = gaps.map(
  ({ job, missing }) => `${job.title} (${job.startsAt}–${job.endsAt}): ${missing} ${missing === 1 ? "person" : "people"}`,
);

const closing =
  gaps.length > 0
    ? ["*We still need:*", ...gapLines, "", "Can you help? Just reply here. Thank you! 🙏"]
    : ["Every job is covered. Thank you all! 🙏"];

const message = ["Hi everyone! Here's who's doing what at our tournament this Saturday 😊", "", ...jobLines, "", ...closing].join(
  "\n",
);

return { message, tournament: { name: tournament.name, date: tournament.date, venue: tournament.venue } };
