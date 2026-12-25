const { jobs } = await tools.listJobs({});
const inLeeds = jobs.filter((j) => /leeds/i.test(`${j.location} ${j.title}`));
let matches = inLeeds.filter(
  (j) => j.status !== "closed" && /contact\s*cent(re|er)\s*advis[eo]r/i.test(j.title)
);
if (matches.length > 1) {
  const exact = matches.filter((j) => /^contact\s*cent(re|er)\s*advis[eo]rs?$/i.test(j.title.trim()));
  if (exact.length) matches = exact;
}
if (matches.length !== 1) {
  return {
    problem: "Could not tell which job is meant, nobody was moved",
    jobs: (matches.length ? matches : inLeeds).map((j) => ({
      id: j.id,
      title: j.title,
      location: j.location,
      status: j.status,
      openedOn: j.openedOn,
    })),
  };
}
const job = matches[0];

// Read every page before moving anybody.
const candidates = [];
let page = 1;
while (page) {
  const result = await tools.listCandidates({ jobId: job.id, page });
  candidates.push(...result.candidates);
  page = result.nextPage;
}

const screened = candidates.filter((c) => c.stage === "phone_screen");
const scored = screened.filter((c) => c.phoneScreenScore !== null);
const toAssessmentDay = scored.filter((c) => c.phoneScreenScore >= 7);
const toReject = scored.filter((c) => c.phoneScreenScore < 5);
const inBetween = scored.filter((c) => c.phoneScreenScore >= 5 && c.phoneScreenScore < 7);
const neverReached = screened.filter((c) => c.phoneScreenScore === null);

const failed = [];
const move = async (list, change) => {
  const moved = [];
  for (const c of list) {
    try {
      await tools.moveCandidate({ candidateId: c.id, ...change });
      moved.push({ name: c.fullName, score: c.phoneScreenScore });
    } catch (e) {
      failed.push({ name: c.fullName, score: c.phoneScreenScore, wantedStage: change.stage, error: String(e?.message ?? e) });
    }
  }
  return moved;
};

const movedToAssessmentDay = await move(toAssessmentDay, { stage: "assessment_day" });
const rejected = await move(toReject, { stage: "rejected", rejectionReason: "requirements_not_met" });

return {
  job: { title: job.title, location: job.location, status: job.status },
  movedToAssessmentDay,
  rejected,
  failed,
  notTouched: {
    inBetween: inBetween
      .sort((a, b) => b.phoneScreenScore - a.phoneScreenScore)
      .map((c) => ({ name: c.fullName, score: c.phoneScreenScore })),
    neverReached: neverReached.map((c) => c.fullName),
    stillInStageApplied: candidates
      .filter((c) => c.stage === "applied")
      .map((c) => ({ name: c.fullName, score: c.phoneScreenScore })),
  },
};
