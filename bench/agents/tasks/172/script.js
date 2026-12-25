const TOMORROW = "2026-05-20";
const NEW_DATE = "2026-05-27"; // exactly one week later, same offset in Oslo

const { interviews } = await tools.listInterviews({ from: TOMORROW, to: TOMORROW });
const scheduled = interviews.filter((i) => i.status === "scheduled");

// Find Ingrid Solheim among the panel members
const normalize = (name) => name.trim().toLowerCase().replace(/\s+/g, " ");
const panelMembers = scheduled.flatMap((i) => i.panel);
const idsWhere = (test) => new Set(panelMembers.filter((p) => test(normalize(p.fullName))).map((p) => p.employeeId));
let ids = idsWhere((name) => name === "ingrid solheim");
if (ids.size === 0) ids = idsWhere((name) => name.startsWith("ingrid ") && name.endsWith(" solheim"));

if (ids.size !== 1) {
  return {
    problem:
      ids.size === 0
        ? "Ingrid Solheim is not on the panel of any scheduled interview tomorrow"
        : "There is more than one Ingrid Solheim, so nothing was changed",
    people: panelMembers.filter((p) => ids.has(p.employeeId)),
    scheduledInterviewsTomorrow: scheduled.map((i) => ({
      jobTitle: i.jobTitle,
      candidate: i.candidate.fullName,
      startsAt: i.startsAt,
      panel: i.panel.map((p) => p.fullName),
    })),
  };
}
const [ingridId] = ids;
const hers = scheduled.filter((i) => i.panel.some((p) => p.employeeId === ingridId));

const moved = [];
const notMoved = [];

const notifyCandidate = async (interview, time) => {
  const { candidate, jobTitle } = interview;
  const firstName = candidate.fullName.trim().split(/\s+/)[0];
  const sms = (what) =>
    `Hi ${firstName}, we're sorry, but we have to move ${what} tomorrow, 20 May. ` +
    `The new time is Wednesday 27 May at ${time} (Oslo time). Everything else stays the same. ` +
    `Please let us know if this doesn't suit you. Sorry for the short notice!`;

  let smsError = null;
  const mobile = candidate.mobile?.trim();
  if (mobile) {
    const long = sms(`your interview for ${jobTitle}`);
    try {
      await tools.sendSms({ to: mobile, text: long.length <= 320 ? long : sms("your interview") });
      return { notifiedBy: "sms", to: mobile };
    } catch (error) {
      smsError = error.message;
    }
  }

  // No mobile number, or the text message failed
  try {
    await tools.sendEmail({
      to: candidate.email,
      subject: "New date for your interview: Wednesday 27 May",
      body: [
        `Hi ${firstName},`,
        "",
        `We're sorry, but we have to move your interview for ${jobTitle} tomorrow, Wednesday 20 May.`,
        "",
        `The new time is Wednesday 27 May 2026 at ${time} (Oslo time). Everything else stays the same.`,
        "",
        "Please let us know if this doesn't suit you. We apologise for the short notice.",
        "",
        "Kind regards,",
        "The recruiting team",
      ].join("\n"),
    });
    return { notifiedBy: "email", to: candidate.email, smsError };
  } catch (error) {
    return { notifiedBy: null, smsError, emailError: error.message };
  }
};

for (const interview of hers) {
  const newStart = NEW_DATE + interview.startsAt.slice(TOMORROW.length);
  const row = {
    interviewId: interview.id,
    candidate: interview.candidate.fullName,
    jobTitle: interview.jobTitle,
    panel: interview.panel.map((p) => p.fullName),
    location: interview.location,
    oldStart: interview.startsAt,
  };

  try {
    await tools.rescheduleInterview({ interviewId: interview.id, startsAt: newStart });
  } catch (error) {
    notMoved.push({ ...row, wantedStart: newStart, reason: error.message });
    continue;
  }

  const notification = await notifyCandidate(interview, newStart.slice(11, 16));
  moved.push({ ...row, newStart, ...notification });
}

return {
  interviewsTomorrow: hers.length,
  moved,
  // The candidates of these interviews were not contacted.
  notMoved,
  movedButCandidateNotReached: moved.filter((m) => m.notifiedBy === null).map((m) => m.candidate),
};
