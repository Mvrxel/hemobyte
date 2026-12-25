const today = "2026-07-22";

// Later absences are needed too: a holiday can be followed directly by another absence.
const [{ pullRequests }, { absences }] = await Promise.all([
  tools.listOpenPullRequests({}),
  tools.listAbsences({ from: today, to: "2027-12-31" }),
]);

const normalize = (email) => email.trim().toLowerCase();

const absencesByEmail = new Map();
for (const absence of absences) {
  if (absence.status !== "approved") continue;
  const email = normalize(absence.employeeEmail);
  if (!absencesByEmail.has(email)) absencesByEmail.set(email, []);
  absencesByEmail.get(email).push(absence);
}

/** First working day on which the person is really back, or null if they are not away today. */
const backOnFor = (email) => {
  const own = absencesByEmail.get(normalize(email)) ?? [];
  let day = today;
  for (;;) {
    const next = own.find((a) => a.firstDay <= day && day <= a.lastDay && a.backOn > day);
    if (!next) return day === today ? null : day;
    day = next.backOn;
  }
};

const users = new Map();
const getUser = (login) => {
  if (!users.has(login)) users.set(login, tools.getUser({ login }).catch(() => null));
  return users.get(login);
};

const formatDay = (day) => {
  const date = new Date(`${day}T00:00:00Z`);
  const weekday = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][date.getUTCDay()];
  const month = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"][date.getUTCMonth()];
  const year = date.getUTCFullYear() === 2026 ? "" : ` ${date.getUTCFullYear()}`;
  return `${weekday}, ${date.getUTCDate()} ${month}${year}`;
};

const joinNames = (parts) =>
  parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}`;

const stuck = [];
const draftsNotMessaged = [];
const reviewerUnknown = [];
await Promise.all(
  pullRequests.map(async (pr) => {
    const waitingFor = pr.reviewers.filter((r) => r.state === "requested");
    if (waitingFor.length === 0) return;
    const people = await Promise.all(
      waitingFor.map(async ({ login }) => {
        const user = await getUser(login);
        return { login, name: user ? user.name : login, known: user !== null, backOn: user ? backOnFor(user.email) : null };
      })
    );
    if (people.some((p) => p.known && p.backOn === null)) return;

    const label = `${pr.repository} #${pr.number}`;
    const unknown = people.filter((p) => !p.known);
    if (unknown.length > 0) {
      reviewerUnknown.push({ pullRequest: label, title: pr.title, unknownReviewers: unknown.map((p) => p.login) });
    } else if (pr.draft) {
      draftsNotMessaged.push({ pullRequest: label, title: pr.title, author: pr.author });
    } else {
      stuck.push({ pr, label, people });
    }
  })
);

const sent = [];
const failed = [];
for (const { pr, label, people } of stuck) {
  const away = people.map((p) => ({ name: p.name, backOn: p.backOn }));
  const summary = { pullRequest: label, title: pr.title, url: pr.url, author: pr.author, away };
  const author = await getUser(pr.author);
  if (!author) {
    failed.push({ ...summary, error: "The author's user name is unknown, so there is no email address to write to." });
    continue;
  }

  const absent = joinNames(people.map((p) => `${p.name} (back on ${formatDay(p.backOn)})`));
  const text = [
    `Hi ${author.name.trim().split(/\s+/)[0]}, your pull request ${label} "${pr.title}" is still waiting for a review, but ${absent} ${people.length === 1 ? "is" : "are"} away at the moment. Could you ask somebody else to review it?`,
    pr.url,
  ].join("\n");

  try {
    await tools.sendChatMessage({ toEmail: author.email, text });
    sent.push({ ...summary, author: author.name, authorAwayUntil: backOnFor(author.email) });
  } catch (error) {
    failed.push({ ...summary, author: author.name, error: String((error && error.message) || error) });
  }
}

return { openPullRequests: pullRequests.length, sent, failed, draftsNotMessaged, reviewerUnknown };
