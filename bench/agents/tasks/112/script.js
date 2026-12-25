const START = "2026-09-01";
const TODAY = "2026-08-13";

const [{ newHires }, { checklists }] = await Promise.all([
  tools.listNewHires({ startsFrom: START, startsTo: START }),
  tools.listChecklists({}),
]);

// Find the standard onboarding checklist. Tasks send emails, so don't guess if it isn't clear which one it is.
const isStandard = (name) => /\bstandard\b/i.test(name);
const isOnboarding = (name) => /\bon-?boarding\b/i.test(name);
const isLeaving = (name) => /off-?boarding|leaver|leaving|exit/i.test(name);
const isOutdated = (name) => /\b(old|outdated|obsolete|archived?|draft|copy)\b/i.test(name);

const usable = checklists.filter((list) => !isOutdated(list.name) && !isLeaving(list.name));
let candidates = usable.filter((list) => isStandard(list.name) && isOnboarding(list.name));
if (candidates.length === 0) candidates = usable.filter((list) => isStandard(list.name));
if (candidates.length === 0) candidates = usable.filter((list) => isOnboarding(list.name));
if (candidates.length !== 1) {
  return {
    problem: "It is not clear which checklist is the standard one. No tasks were created.",
    candidates,
    checklists,
  };
}
const checklist = await tools.getChecklist({ checklistId: candidates[0].id });

// Leave out Marta Lindqvist. If her name is not there in full, leave out whoever could be her.
const plain = (name) => name.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase();
const confirmed = newHires.filter((hire) => hire.status === "confirmed");
let skipped = confirmed.filter((hire) => plain(hire.fullName).includes("marta") && plain(hire.fullName).includes("lindqvist"));
const martaFound = newHires.some(
  (hire) => plain(hire.fullName).includes("marta") && plain(hire.fullName).includes("lindqvist")
);
if (!martaFound) {
  skipped = confirmed.filter((hire) => /\bmart(h)?a\b|lind(q|k)vist|lindquist/.test(plain(hire.fullName)));
}
const hires = confirmed.filter((hire) => !skipped.includes(hire));

const dueDate = (startsOn, days) => {
  const date = new Date(`${startsOn}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  const weekday = date.getUTCDay();
  if (weekday === 6) date.setUTCDate(date.getUTCDate() - 1);
  if (weekday === 0) date.setUTCDate(date.getUTCDate() - 2);
  return date.toISOString().slice(0, 10);
};

const assigneeFor = (item, hire) => {
  if (item.responsible === "manager") return hire.managerId ?? hire.hrPartnerId;
  if (item.responsible === "hr_partner") return hire.hrPartnerId;
  return item.teamId;
};

const appliesTo = (item, hire) =>
  item.appliesTo === "everyone" ||
  (item.appliesTo === "office_only" && hire.workplace === "office") ||
  (item.appliesTo === "remote_only" && hire.workplace === "remote");

const people = [];
const notCreated = [];
const dueInThePast = [];

for (const hire of hires) {
  const items = checklist.items.filter((item) => appliesTo(item, hire));
  let created = 0;
  for (const item of items) {
    const assigneeId = assigneeFor(item, hire);
    const dueOn = dueDate(hire.startsOn, item.dueInDays);
    if (!assigneeId) {
      notCreated.push({ person: hire.fullName, title: item.title, dueOn, reason: "nobody is set as responsible" });
      continue;
    }
    try {
      await tools.createTask({ newHireId: hire.id, title: item.title, assigneeId, dueOn });
      created++;
      if (dueOn < TODAY) dueInThePast.push({ person: hire.fullName, title: item.title, dueOn });
    } catch (error) {
      notCreated.push({ person: hire.fullName, title: item.title, dueOn, reason: error.message });
    }
  }
  people.push({
    name: hire.fullName,
    jobTitle: hire.jobTitle,
    workplace: hire.workplace,
    tasksCreated: created,
    tasksPlanned: items.length,
    managerTasksWentToHrPartner: hire.managerId === null,
  });
}

return {
  checklist: { name: checklist.name, items: checklist.items.length },
  people,
  totalCreated: people.reduce((sum, person) => sum + person.tasksCreated, 0),
  notCreated,
  dueInThePast,
  skipped: skipped.map((hire) => hire.fullName),
  martaLindqvistFound: martaFound,
  withdrawn: newHires.filter((hire) => hire.status === "withdrawn").map((hire) => hire.fullName),
};
