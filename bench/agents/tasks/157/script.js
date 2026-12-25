const IN_THE_RUNNING = ["new", "shortlisted", "interviewed"];
const norm = (value) => (value ?? "").trim().toLowerCase();
const fullName = (a) => `${a.firstName.trim()} ${a.lastName.trim()}`;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const isTomasz = (a) => norm(a.firstName).split(/\s+/)[0] === "tomasz";

async function readApplicants(jobId) {
  const all = [];
  let page = 1;
  while (page) {
    const result = await tools.listApplicants({ jobId, page });
    all.push(...result.applicants);
    page = result.nextPage;
  }
  return all;
}

// Find the weekend baker job that Tomasz applied for.
const jobs = await tools.listJobs({});
const bakerJobs = jobs.filter((j) => /\bbakers?\b/i.test(j.title) && /week[\s-]?end/i.test(j.title));
const openBakerJobs = bakerJobs.filter((j) => j.status === "open");
const candidates = [];
for (const job of openBakerJobs.length > 0 ? openBakerJobs : bakerJobs) {
  candidates.push({ job, applicants: await readApplicants(job.id) });
}
const matches = candidates.filter(({ applicants }) => applicants.some(isTomasz));
if (matches.length !== 1) {
  return {
    done: false,
    problem:
      matches.length === 0
        ? "Found no weekend baker job with an applicant called Tomasz. Nothing was sent or changed."
        : "Found more than one weekend baker job with an applicant called Tomasz. Nothing was sent or changed.",
    jobs: (bakerJobs.length > 0 ? bakerJobs : jobs).map((j) => ({
      title: j.title,
      status: j.status,
      postedOn: j.postedOn,
      applicantCount: j.applicantCount,
    })),
  };
}
const { job, applicants } = matches[0];

// Work out which Tomasz got the job. If that stays unclear, leave everyone called Tomasz alone.
const tomaszNames = (list) => [...new Set(list.map((a) => norm(fullName(a))))];
const allTomasz = applicants.filter(isTomasz);
let takenBy = tomaszNames(allTomasz);
for (const stage of ["hired", "interviewed"]) {
  if (takenBy.length === 1) break;
  const atStage = tomaszNames(allTomasz.filter((a) => a.stage === stage));
  if (atStage.length === 1) takenBy = atStage;
}
const hiredRecords = allTomasz.filter((a) => takenBy.includes(norm(fullName(a))));
const hiredIds = new Set(hiredRecords.map((a) => a.id));
const hiredEmails = new Set(hiredRecords.map((a) => norm(a.email)).filter(Boolean));

const others = applicants.filter(
  (a) => IN_THE_RUNNING.includes(a.stage) && !hiredIds.has(a.id) && !hiredEmails.has(norm(a.email))
);

// One entry per email address, so that people who applied twice get one email.
const people = new Map();
const toCall = [];
for (const applicant of others) {
  const email = norm(applicant.email);
  if (!email) {
    toCall.push({ name: fullName(applicant), phone: applicant.phone, stage: applicant.stage });
    continue;
  }
  people.set(email, [...(people.get(email) ?? []), applicant]);
}

async function sendWithRetry(message) {
  const maxAttempts = 6;
  for (let attempt = 1; ; attempt++) {
    try {
      return await tools.sendEmail(message);
    } catch (error) {
      // Only "busy" guarantees that nothing was sent.
      if (!/busy/i.test(error.message) || attempt === maxAttempts) throw error;
      await sleep(500 * 2 ** (attempt - 1));
    }
  }
}

const emailedAndRejected = [];
const emailFailed = [];
const emailedButNotMoved = [];

for (const applications of people.values()) {
  const [person] = applications;
  try {
    await sendWithRetry({
      applicantId: person.id,
      subject: "Your application for the weekend baker job",
      body: [
        `Hi ${person.firstName.trim()},`,
        "Thank you for applying for our weekend baker job. The position has now been filled, so we won't be taking your application any further.",
        "Thank you for your interest and the time you took. We wish you all the best.",
        "Kind regards",
      ].join("\n\n"),
    });
  } catch (error) {
    emailFailed.push({ name: fullName(person), email: person.email, phone: person.phone, error: error.message });
    continue;
  }

  const notMoved = [];
  for (const application of applications) {
    try {
      await tools.updateApplicant({ applicantId: application.id, stage: "rejected" });
    } catch (error) {
      notMoved.push({ appliedOn: application.appliedOn, stage: application.stage, error: error.message });
    }
  }
  if (notMoved.length > 0) {
    emailedButNotMoved.push({ name: fullName(person), applications: notMoved });
  } else {
    emailedAndRejected.push({ name: fullName(person), applications: applications.length });
  }
}

return {
  done: emailFailed.length === 0 && emailedButNotMoved.length === 0,
  job: { title: job.title, status: job.status },
  tomasz: {
    unclearWhichOne: takenBy.length > 1,
    leftUntouched: hiredRecords.map((a) => ({ name: fullName(a), stage: a.stage })),
  },
  emailedAndRejected,
  toCall,
  emailFailedAndNotMoved: emailFailed,
  emailedButNotMoved,
};
