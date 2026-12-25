const TODAY = "2026-04-14";
const MAX_TEXT_LENGTH = 480;
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

async function loadTasks(status) {
  const found = [];
  let page = 1;
  let totalPages = 1;
  do {
    const result = await tools.listTasks({ status, page });
    found.push(...result.tasks);
    totalPages = result.totalPages;
    page++;
  } while (page <= totalPages);
  return found;
}

function longDate(day) {
  const date = new Date(day.slice(0, 10) + "T00:00:00Z");
  const year = date.getUTCFullYear() === 2026 ? "" : ` ${date.getUTCFullYear()}`;
  return `${WEEKDAYS[date.getUTCDay()]} ${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]}${year}`;
}

function shortDate(day) {
  const date = new Date(day.slice(0, 10) + "T00:00:00Z");
  const year = date.getUTCFullYear() === 2026 ? "" : ` ${date.getUTCFullYear()}`;
  return `${date.getUTCDate()} ${MONTHS[date.getUTCMonth()].slice(0, 3)}${year}`;
}

function emailBody(member, jobs) {
  const one = jobs.length === 1;
  return [
    `Hi ${member.firstName},`,
    "",
    one
      ? "I hope you're well! Just a friendly reminder that this allotment job of yours is now overdue:"
      : "I hope you're well! Just a friendly reminder that these allotment jobs of yours are now overdue:",
    "",
    ...jobs.map((job) => `- ${job.title.trim()} (was due on ${longDate(job.dueOn)})`),
    "",
    `Could you fit ${one ? "it" : "them"} in soon? If you've already finished or could do with a hand, just let me know.`,
    "",
    "Many thanks,",
    "Pat",
  ].join("\n");
}

// All jobs and dates have to fit into one text, so long titles are shortened if necessary.
function textMessage(member, jobs) {
  const build = (maxTitle) => {
    const list = jobs
      .map((job) => {
        const title = job.title.trim();
        const shown = title.length > maxTitle ? title.slice(0, maxTitle - 1).trimEnd() + "…" : title;
        return `${shown} (due ${shortDate(job.dueOn)})`;
      })
      .join("; ");
    return `Hi ${member.firstName}, a friendly reminder about your overdue allotment ${jobs.length === 1 ? "job" : "jobs"}: ${list}. Could you fit ${jobs.length === 1 ? "it" : "them"} in soon? Many thanks, Pat`;
  };
  let text = build(Infinity);
  for (let maxTitle = 80; text.length > MAX_TEXT_LENGTH && maxTitle >= 10; maxTitle -= 5) {
    text = build(maxTitle);
  }
  return text.length <= MAX_TEXT_LENGTH ? text : null;
}

async function sendEmailWithRetry(message) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await tools.sendEmail(message);
    } catch (error) {
      if (attempt >= 8 || !/busy/i.test(String(error?.message ?? error))) throw error;
    }
  }
}

const [todo, doing, members] = await Promise.all([loadTasks("todo"), loadTasks("doing"), tools.listMembers({})]);

const tasksById = new Map([...todo, ...doing].map((task) => [task.id, task]));
const overdue = [...tasksById.values()]
  .filter((task) => task.dueOn && task.dueOn.slice(0, 10) < TODAY)
  .sort((a, b) => a.dueOn.localeCompare(b.dueOn));

const jobsByMember = new Map();
for (const task of overdue) {
  for (const memberId of new Set(task.memberIds)) {
    if (!jobsByMember.has(memberId)) jobsByMember.set(memberId, []);
    jobsByMember.get(memberId).push(task);
  }
}

const membersById = new Map(members.map((member) => [member.id, member]));
const describe = (jobs) => jobs.map((job) => ({ title: job.title, dueOn: job.dueOn }));

const reminded = [];
const noEmailOrMobile = [];
const sendingFailed = [];
const notInMemberList = [];

for (const [memberId, jobs] of jobsByMember) {
  const member = membersById.get(memberId);
  if (!member) {
    notInMemberList.push({ memberId, jobs: describe(jobs) });
    continue;
  }

  const name = `${member.firstName} ${member.lastName}`;
  const email = member.email?.trim();
  const mobile = member.mobile?.trim();

  if (!email && !mobile) {
    noEmailOrMobile.push({ name, plot: member.plot, jobs: describe(jobs) });
    continue;
  }

  try {
    if (email) {
      await sendEmailWithRetry({
        to: email,
        subject: jobs.length === 1 ? "A friendly reminder about your allotment job" : "A friendly reminder about your allotment jobs",
        body: emailBody(member, jobs),
      });
      reminded.push({ name, by: "email", jobs: describe(jobs) });
    } else {
      const text = textMessage(member, jobs);
      if (text === null) throw new Error("Too many overdue jobs to fit into one text message, nothing sent");
      await tools.sendTextMessage({ to: mobile, text });
      reminded.push({ name, by: "text", jobs: describe(jobs) });
    }
  } catch (error) {
    sendingFailed.push({
      name,
      triedBy: email ? "email" : "text",
      email: email || null,
      mobile: mobile || null,
      error: String(error?.message ?? error),
      jobs: describe(jobs),
    });
  }
}

return {
  overdueJobs: overdue.length,
  reminded,
  notReached: { noEmailOrMobile, sendingFailed, notInMemberList },
  overdueJobsNobodyHasTakenOn: describe(overdue.filter((task) => task.memberIds.length === 0)),
};
