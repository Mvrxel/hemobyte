const TODAY = "2026-11-17";
const AUDIT_DAY = "2026-11-19";

const addMonths = (day, months) => {
  const [y, m, d] = day.split("-").map(Number);
  const lastOfMonth = new Date(Date.UTC(y, m + months, 0)).getUTCDate();
  return new Date(Date.UTC(y, m - 1 + months, Math.min(d, lastOfMonth))).toISOString().slice(0, 10);
};
const dayBefore = (day) => new Date(Date.parse(day + "T00:00:00Z") - 86400000).toISOString().slice(0, 10);

const readAll = async (load, key) => {
  const all = [];
  let page = 1;
  while (page) {
    const result = await load(page);
    all.push(...result[key]);
    page = result.nextPage;
  }
  return all;
};

const [{ directorates }, { courses }, staff] = await Promise.all([
  tools.listDirectorates({}),
  tools.listCourses({}),
  readAll((page) => tools.listStaff({ page }), "staff"),
]);

const mandatory = courses.filter((c) => c.mandatory);
if (!mandatory.length) return { error: "The catalogue has no mandatory courses." };

// For each mandatory course: the latest pass and the latest attempt of each person.
const records = new Map();
await Promise.all(
  mandatory.map(async (course) => {
    const attempts = await readAll((page) => tools.listCourseAttempts({ courseId: course.id, page }), "attempts");
    const byStaff = new Map();
    for (const a of attempts) {
      const r = byStaff.get(a.staffId) || { lastPass: null, lastFail: null };
      const field = a.result === "passed" ? "lastPass" : "lastFail";
      if (!r[field] || a.takenOn > r[field]) r[field] = a.takenOn;
      byStaff.set(a.staffId, r);
    }
    records.set(course.id, byStaff);
  })
);

const startedBy = addMonths(TODAY, -1);
const onLeave = staff.filter((s) => s.status === "long_term_leave");
const newStarters = staff.filter((s) => s.status !== "long_term_leave" && s.startedOn > startedBy);
const counted = staff.filter((s) => s.status !== "long_term_leave" && s.startedOn <= startedBy);

const directorateName = new Map(directorates.map((d) => [d.id, d.name]));
const runningOutBeforeAudit = [];

const checked = counted.map((person) => {
  const missing = [];
  for (const course of mandatory) {
    const r = records.get(course.id).get(person.id) || { lastPass: null, lastFail: null };
    if (r.lastPass) {
      if (course.validForMonths === null) continue;
      // The first day on which the pass no longer counts.
      const end = addMonths(r.lastPass, course.validForMonths);
      if (TODAY < end) {
        if (end <= AUDIT_DAY) {
          runningOutBeforeAudit.push({
            name: person.fullName,
            directorate: directorateName.get(person.directorateId) || person.directorateId,
            course: course.title,
            lastValidDay: dayBefore(end),
          });
        }
        continue;
      }
      missing.push({ course: course.title, reason: `passed on ${r.lastPass}, valid until ${dayBefore(end)}` });
    } else {
      const entry = { course: course.title, reason: r.lastFail ? `failed on ${r.lastFail}, no pass` : "no attempt on record" };
      // The records start in 2023, so an older pass that still counts would not show up.
      const couldBeOlder =
        person.startedOn < "2023-01-01" &&
        (course.validForMonths === null || addMonths("2022-12-31", course.validForMonths) > TODAY);
      if (couldBeOlder) entry.mayHavePassedBefore2023 = true;
      missing.push(entry);
    }
  }
  return { person, missing };
});

const summary = directorates.map((d) => {
  const people = checked.filter((c) => c.person.directorateId === d.id);
  const upToDate = people.filter((c) => c.missing.length === 0).length;
  const share = people.length ? upToDate / people.length : null;
  const row = {
    directorate: d.name,
    director: d.directorName,
    percent: share === null ? null : Math.round(share * 100),
    upToDate,
    staffCounted: people.length,
  };
  // Decided on the exact share, so 79.6 % is listed although it is shown as 80 %.
  if (share !== null && share < 0.8) {
    row.peopleMissingSomething = people
      .filter((c) => c.missing.length)
      .map((c) => ({ name: c.person.fullName, missing: c.missing }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }
  return { share, row };
});
summary.sort((a, b) => (a.share === null ? 2 : a.share) - (b.share === null ? 2 : b.share) || a.row.directorate.localeCompare(b.row.directorate));

return {
  asOf: TODAY,
  mandatoryCourses: mandatory.map((c) => ({ title: c.title, validForMonths: c.validForMonths })),
  directorates: summary.map((s) => s.row),
  leftOut: {
    longTermLeave: onLeave.length,
    startedAfter: startedBy,
    startedLessThanAMonthAgo: newStarters.length,
  },
  countedStaffWithUnknownDirectorate: counted.filter((s) => !directorateName.has(s.directorateId)).map((s) => s.fullName),
  passesRunningOutBeforeAuditOnThursday: runningOutBeforeAudit,
};
